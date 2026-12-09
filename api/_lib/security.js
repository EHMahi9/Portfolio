const crypto = require('node:crypto');
const dns = require('node:dns/promises');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');

const inMemoryBuckets = new Map();

function getClientIp(request) {
  return (
    ['x-real-ip', 'x-vercel-forwarded-for', 'x-forwarded-for']
      .map((name) => String(request.headers?.[name] || '').split(',')[0].trim())
      .find((value) => net.isIP(value)) ||
    request.socket?.remoteAddress ||
    'unknown'
  );
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

const developmentSecret = crypto.randomBytes(32);

function getChallengeSecret() {
  if (process.env.CONTACT_CHALLENGE_SECRET) {
    return process.env.CONTACT_CHALLENGE_SECRET;
  }
  const serverSecretAnchor =
    process.env.TURNSTILE_SECRET_KEY ||
    process.env.RESEND_API_KEY ||
    process.env.TELEGRAM_BOT_TOKEN;
  if (serverSecretAnchor) {
    return crypto
      .createHmac('sha256', serverSecretAnchor)
      .update('ehmahi-contact-challenge-v1')
      .digest('hex');
  }
  return process.env.NODE_ENV !== 'production' && !process.env.VERCEL_ENV ? developmentSecret : null;
}

function createChallengeToken(nowMs = Date.now()) {
  if (!getChallengeSecret()) return null;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${nowMs}.${nonce}`;
  const sig = crypto.createHmac('sha256', getChallengeSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyChallengeToken(token, options = {}) {
  const { minAgeMs = 3000, maxAgeMs = 2 * 60 * 60 * 1000, nowMs = Date.now() } = options;
  if (!getChallengeSecret()) return { ok: false, unavailable: true, reason: 'Form security is unavailable.' };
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
  return { ok: true, nonce, expiresAt: Number(issuedRaw) + maxAgeMs };
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return process.env.VERCEL_ENV === 'production'
      ? { ok: false, unavailable: true, reason: 'Human verification is unavailable.' }
      : { ok: true, enforced: false };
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
    if (data?.success !== true || (process.env.TURNSTILE_EXPECTED_HOSTNAME &&
      data.hostname !== process.env.TURNSTILE_EXPECTED_HOSTNAME)) {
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
  if (!url && !token) return null;
  if (!url || !token) throw new Error('Redis configuration incomplete');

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
    const results = await res.json();
    if (!Array.isArray(results) || results.length !== commands.length ||
        results.some((entry) => !entry || !Object.hasOwn(entry, 'result') || entry.error)) {
      throw new Error('Invalid Redis response');
    }
    return results;
  } finally {
    clearTimeout(timer);
  }
}

const maxKeys = 10000;

function getMemoryEntry(key) {
  const now = Date.now();
  for (const [entryKey, entry] of inMemoryBuckets) {
    if (entry.expiresAt <= now) inMemoryBuckets.delete(entryKey);
  }
  return inMemoryBuckets.get(key);
}

function setMemoryEntry(key, entry) {
  if (!inMemoryBuckets.has(key) && inMemoryBuckets.size >= maxKeys) {
    throw new Error('Memory quota storage full');
  }
  inMemoryBuckets.set(key, entry);
}

function checkInMemoryFallback(key, limit, windowMs) {
  const entry = getMemoryEntry(key) || { count: 0, expiresAt: Date.now() + windowMs };
  if (entry.count >= limit) return false;
  setMemoryEntry(key, { ...entry, count: entry.count + 1 });
  return true;
}

async function consumeChallenge({ nonce, expiresAt }) {
  const key = `contact:challenge:${nonce}`;
  const ttl = expiresAt - Date.now();
  if (ttl <= 0) return false;
  if (process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN) {
    const [result] = await runUpstashPipeline([['SET', key, '1', 'PX', ttl, 'NX']]);
    return result.result === 'OK';
  }
  if (getMemoryEntry(key)) return false;
  setMemoryEntry(key, { expiresAt });
  return true;
}

async function contactDedup(payload, delivered = false) {
  const key = `contact:delivered:${sha256(payload)}`;
  if (process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN) {
    const [result] = await runUpstashPipeline([
      delivered ? ['SET', key, '1', 'EX', 86400] : ['GET', key]
    ]);
    if (delivered && result.result !== 'OK') throw new Error('Dedup write failed');
    return result.result !== null;
  }
  if (delivered) setMemoryEntry(key, { expiresAt: Date.now() + 86400000 });
  return Boolean(getMemoryEntry(key));
}

async function enforceRateLimits({
  scope = 'contact',
  ip,
  email = '',
  ipLimit = 3,
  ipWindowSec = 600,
  emailLimit = 2,
  emailWindowSec = 86400,
  dailyGlobalLimit = 25
}) {
  const ipKey = `rl:${scope}:ip:${sha256(ip)}`;
  const emailKey = email ? `rl:${scope}:em:${sha256(email.toLowerCase())}` : null;
  const today = new Date().toISOString().slice(0, 10);
  const dailyKey = `rl:${scope}:daily:${today}`;

  const hasUpstash = Boolean(process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN);
  try {
    if (!hasUpstash) {
      if (!checkInMemoryFallback(ipKey, ipLimit, ipWindowSec * 1000)) {
        return { allowed: false, reason: 'Too many requests from your network. Please wait a few minutes.' };
      }
      if (emailKey && !checkInMemoryFallback(emailKey, emailLimit, emailWindowSec * 1000)) {
        return { allowed: false, reason: 'Daily message limit reached for this email.' };
      }
      if (!checkInMemoryFallback(dailyKey, dailyGlobalLimit, 86400000)) {
        return { allowed: false, reason: 'Daily request limit reached.' };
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
    const results = await runUpstashPipeline(commands);
    const ipCount = results[0].result;
    const dailyCount = results[2].result;
    if (![ipCount, dailyCount, ...(emailKey ? [results[4].result] : [])]
      .every((count) => Number.isSafeInteger(count) && count > 0)) {
      throw new Error('Invalid Redis quota count');
    }
    if (ipCount > ipLimit) {
      return { allowed: false, reason: 'Too many requests. Please wait 10 minutes before trying again.' };
    }
    if (dailyCount > dailyGlobalLimit) {
      return { allowed: false, reason: 'Daily inquiry queue full. Please email ebnulhasanmahi001@gmail.com directly.' };
    }
    if (emailKey) {
      const emailCount = results[4].result;
      if (emailCount > emailLimit) {
        return { allowed: false, reason: 'Daily submission limit reached for this email address.' };
      }
    }
    return { allowed: true, backend: 'upstash' };
  } catch {
    return { allowed: false, unavailable: true, reason: 'Rate limiting is temporarily unavailable.' };
  }
}

function isPrivateIpAddress(rawIp) {
  const ip = String(rawIp).trim().toLowerCase();
  if (net.isIPv4(ip)) {
    const [a, b, c] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) ||
        (b === 88 && c === 99))) ||
      (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
      (a === 203 && b === 0 && c === 113);
  }

  if (net.isIPv6(ip) && !ip.includes('%')) {
    const normalized = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
    const mapped = /^::ffff:([0-9a-f]+):([0-9a-f]+)$/.exec(normalized);
    if (mapped) {
      const [, high, low] = mapped.map((part) => Number.parseInt(part, 16));
      return isPrivateIpAddress(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`);
    }
    const [first, second] = normalized.split(':').map((part) => Number.parseInt(part || '0', 16));
    return (first & 0xe000) !== 0x2000 ||
      (first === 0x2001 && (second < 0x200 || second === 0xdb8)) ||
      first === 0x2002 || first === 0x3fff || first === 0x3ffe;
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
  if (parsed.port) throw new Error('Only standard HTTP and HTTPS ports are supported.');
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
    return { url: parsed, address: bareHost, family: net.isIP(bareHost) };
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

  return { url: parsed, address: records[0].address, family: net.isIP(records[0].address) };
}

function requestPinned({ url, address, family }, options = {}, timeoutMs = 5000) {
  const transport = url.protocol === 'https:' ? https : http;
  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const request = transport.request(url, {
      method: options.method || 'GET',
      headers: { ...options.headers, Host: url.host, 'Accept-Encoding': 'identity' },
      agent: false,
      ...(transport === https && !net.isIP(hostname) ? { servername: hostname } : {}),
      family,
      lookup: (_host, lookupOptions, callback) => {
        if (lookupOptions.all) callback(null, [{ address, family }]);
        else callback(null, address, family);
      }
    });
    let response;
    const timer = setTimeout(() => {
      const error = new Error('Target request timed out');
      error.name = 'AbortError';
      response?.destroy();
      request.destroy(error);
      reject(error);
    }, timeoutMs);
    const fail = (error) => {
      clearTimeout(timer);
      reject(error);
    };
    request.on('error', fail);
    request.on('response', (incoming) => {
      response = incoming;
      const headerTime = Date.now() - startedAt;
      const chunks = [];
      let bytes = 0;
      response.on('error', fail);
      response.on('aborted', () => fail(new Error('Target response aborted')));
      response.on('data', (chunk) => {
        bytes += chunk.length;
        if (bytes > 128 * 1024) {
          fail(new Error('Target response exceeds 128 KiB'));
          response.destroy();
          request.destroy();
          return;
        }
        chunks.push(chunk);
      });
      response.on('end', () => {
        clearTimeout(timer);
        resolve({
          status: response.statusCode,
          headers: new Headers(response.headers),
          body: Buffer.concat(chunks).toString('utf8'),
          headerTime
        });
      });
    });
    request.end();
  });
}

module.exports = {
  assertSafePublicHttpUrl,
  consumeChallenge,
  contactDedup,
  requestPinned,
  createChallengeToken,
  enforceRateLimits,
  getClientIp,
  isPrivateIpAddress,
  sha256,
  verifyChallengeToken,
  verifyTurnstile
};
