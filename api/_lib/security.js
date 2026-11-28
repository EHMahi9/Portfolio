const crypto = require('node:crypto');
const dns = require('node:dns/promises');
const net = require('node:net');

const inMemoryBuckets = new Map();

function getClientIp(request) {
  return (
    request.headers?.['x-forwarded-for']?.split(',')[0].trim() ||
    request.socket?.remoteAddress ||
    'unknown'
  );
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function getChallengeSecret() {
  if (process.env.CONTACT_CHALLENGE_SECRET) {
    return process.env.CONTACT_CHALLENGE_SECRET;
  }
  return sha256(process.env.VERCEL_URL || 'mahi-portfolio-challenge-secret-v1');
}

function createChallengeToken(nowMs = Date.now()) {
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${nowMs}.${nonce}`;
  const sig = crypto.createHmac('sha256', getChallengeSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyChallengeToken(token, options = {}) {
  const { minAgeMs = 3000, maxAgeMs = 2 * 60 * 60 * 1000, nowMs = Date.now() } = options;
  if (typeof token !== 'string') {
    return { ok: false, reason: 'Missing form security token. Please wait 3 seconds and retry.' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Invalid form security token.' };
  }
  const [issuedRaw, nonce, sig] = parts;
  if (!/^\d+$/.test(issuedRaw) || !/^[0-9a-f]{16}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(sig)) {
    return { ok: false, reason: 'Malformed form security token.' };
  }

  const payload = `${issuedRaw}.${nonce}`;
  const expectedSig = crypto.createHmac('sha256', getChallengeSecret()).update(payload).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, reason: 'Invalid form security signature.' };
  }

  const ageMs = nowMs - Number(issuedRaw);
  if (ageMs < minAgeMs) {
    return { ok: false, reason: 'Submitted too quickly. Please wait a couple of seconds and send again.' };
  }
  if (ageMs > maxAgeMs) {
    return { ok: false, reason: 'Form session expired. Please refresh or click send again.' };
  }
  return { ok: true };
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true, enforced: false };
  }
  if (typeof token !== 'string' || !token.trim()) {
    return { ok: false, enforced: true, reason: 'Please complete the human verification check.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        secret,
        response: token.trim(),
        remoteip: ip
      })
    });
    if (!res.ok) {
      return { ok: false, enforced: true, reason: 'Human verification service rejected request.' };
    }
    const data = await res.json();
    if (!data?.success) {
      return { ok: false, enforced: true, reason: 'Human verification failed. Please retry.' };
    }
    return { ok: true, enforced: true };
  } catch {
    return { ok: false, enforced: true, reason: 'Human verification timed out. Please retry.' };
  } finally {
    clearTimeout(timer);
  }
}

async function runUpstashPipeline(commands) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${url.replace(/\/+$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      signal: controller.signal,
      body: JSON.stringify(commands)
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function checkInMemoryFallback(key, limit, windowMs) {
  const now = Date.now();
  const entries = (inMemoryBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  entries.push(now);
  inMemoryBuckets.set(key, entries);
  return entries.length <= limit;
}

async function enforceRateLimits({
  scope = 'contact',
  ip,
  email = '',
  dedupPayload = '',
  ipLimit = 3,
  ipWindowSec = 600,
  emailLimit = 2,
  emailWindowSec = 86400,
  dailyGlobalLimit = 25
}) {
  const ipKey = `rl:${scope}:ip:${sha256(ip)}`;
  const emailKey = email ? `rl:${scope}:em:${sha256(email.toLowerCase())}` : null;
  const dedupKey = dedupPayload ? `rl:${scope}:dup:${sha256(dedupPayload)}` : null;
  const today = new Date().toISOString().slice(0, 10);
  const dailyKey = `rl:${scope}:daily:${today}`;

  const hasUpstash = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!hasUpstash) {
    if (!checkInMemoryFallback(ipKey, ipLimit, ipWindowSec * 1000)) {
      return { allowed: false, reason: 'Too many requests from your network. Please wait a few minutes.' };
    }
    if (emailKey && !checkInMemoryFallback(emailKey, emailLimit, emailWindowSec * 1000)) {
      return { allowed: false, reason: 'Daily message limit reached for this email.' };
    }
    if (dedupKey && !checkInMemoryFallback(dedupKey, 1, 86400 * 1000)) {
      return { allowed: false, reason: 'Duplicate message already received.' };
    }
    return { allowed: true, backend: 'memory' };
  }

  const commands = [
    ['INCR', ipKey],
    ['EXPIRE', ipKey, ipWindowSec, 'NX'],
    ['INCR', dailyKey],
    ['EXPIRE', dailyKey, 86400, 'NX']
  ];
  if (emailKey) {
    commands.push(['INCR', emailKey], ['EXPIRE', emailKey, emailWindowSec, 'NX']);
  }
  if (dedupKey) {
    commands.push(['SET', dedupKey, '1', 'EX', 86400, 'NX']);
  }

  try {
    const results = await runUpstashPipeline(commands);
    const ipCount = Number(results[0]?.result || 0);
    const dailyCount = Number(results[2]?.result || 0);
    if (ipCount > ipLimit) {
      return { allowed: false, reason: 'Too many requests. Please wait 10 minutes before trying again.' };
    }
    if (dailyCount > dailyGlobalLimit) {
      return { allowed: false, reason: 'Daily inquiry queue full. Please email ebnulhasanmahi001@gmail.com directly.' };
    }
    let idx = 4;
    if (emailKey) {
      const emailCount = Number(results[idx]?.result || 0);
      idx += 2;
      if (emailCount > emailLimit) {
        return { allowed: false, reason: 'Daily submission limit reached for this email address.' };
      }
    }
    if (dedupKey) {
      const dedupSet = results[idx]?.result;
      if (dedupSet !== 'OK') {
        return { allowed: false, reason: 'Identical message was already submitted recently.' };
      }
    }
    return { allowed: true, backend: 'upstash' };
  } catch (err) {
    console.error('Upstash rate limit error:', err.message);
    if (!checkInMemoryFallback(ipKey, ipLimit, ipWindowSec * 1000)) {
      return { allowed: false, reason: 'Too many requests. Please try again shortly.' };
    }
    return { allowed: true, backend: 'memory-fallback' };
  }
}

function isPrivateIpAddress(rawIp) {
  let ip = String(rawIp).trim().toLowerCase();
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }

  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  if (net.isIPv6(ip)) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // ULA fc00::/7
    if (ip.startsWith('fe80:') || ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb')) {
      return true;
    }
    return false;
  }

  return true;
}

async function assertSafePublicHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('Please enter a valid URL.');
  }
  const trimmed = rawUrl.trim();
  if (trimmed.length > 300) {
    throw new Error('URL is too long.');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format. Include https://');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http:// or https:// URLs are supported.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Embedded credentials in URL are not allowed.');
  }

  const host = parsed.hostname.toLowerCase();
  const bareHost = host.startsWith('[') && host.endsWith(']') ? host.slice(1, -1) : host;
  if (
    bareHost === 'localhost' ||
    bareHost.endsWith('.localhost') ||
    bareHost.endsWith('.local') ||
    bareHost.endsWith('.internal')
  ) {
    throw new Error('Local or private hostnames cannot be scanned.');
  }

  if (net.isIP(bareHost)) {
    if (isPrivateIpAddress(bareHost)) {
      throw new Error('Private IP ranges cannot be scanned.');
    }
    return parsed;
  }

  let records;
  try {
    records = await dns.lookup(bareHost, { all: true });
  } catch {
    throw new Error('Could not resolve domain name.');
  }

  if (!records.length || records.some((rec) => isPrivateIpAddress(rec.address))) {
    throw new Error('Target domain resolves to a restricted network address.');
  }

  return parsed;
}

module.exports = {
  assertSafePublicHttpUrl,
  createChallengeToken,
  enforceRateLimits,
  getClientIp,
  isPrivateIpAddress,
  sha256,
  verifyChallengeToken,
  verifyTurnstile
};
