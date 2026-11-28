import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const security = require('../api/_lib/security.js');
const contactHandler = require('../api/contact.js');
const quickAuditHandler = require('../api/quick-audit.js');

function createMockReq({ method = 'GET', url = '/api/contact', headers = {}, body = null, query = undefined } = {}) {
  return {
    method,
    url,
    headers,
    body,
    query,
    socket: { remoteAddress: headers['x-forwarded-for'] || '203.0.113.10' }
  };
}

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    jsonBody: null,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.jsonBody = payload;
      return this;
    }
  };
  return res;
}

test('verifyChallengeToken blocks sub-3s bots, forged signatures, and expired tokens while allowing >=3s valid tokens', () => {
  const now = 1_750_000_000_000;

  const missing = security.verifyChallengeToken(undefined, { nowMs: now });
  assert.equal(missing.ok, false);

  const tooFastToken = security.createChallengeToken(now - 900);
  const tooFast = security.verifyChallengeToken(tooFastToken, { nowMs: now });
  assert.equal(tooFast.ok, false);
  assert.match(tooFast.reason, /quickly/i);

  const expiredToken = security.createChallengeToken(now - 3 * 60 * 60 * 1000);
  const expired = security.verifyChallengeToken(expiredToken, { nowMs: now });
  assert.equal(expired.ok, false);
  assert.match(expired.reason, /expired/i);

  const validToken = security.createChallengeToken(now - 5_000);
  const parts = validToken.split('.');
  const tamperedToken = `${parts[0]}.${parts[1]}.${parts[2].replace(/^./, parts[2][0] === 'a' ? 'b' : 'a')}`;
  const tampered = security.verifyChallengeToken(tamperedToken, { nowMs: now });
  assert.equal(tampered.ok, false);

  const valid = security.verifyChallengeToken(validToken, { nowMs: now });
  assert.equal(valid.ok, true);
});

test('SSRF URL guard blocks private/loopback/metadata IPs, local hosts, and non-HTTP schemes', async () => {
  const blockedUrls = [
    'http://127.0.0.1/admin',
    'http://169.254.169.254/latest/meta-data/',
    'http://10.0.0.12/internal',
    'http://172.16.4.2/',
    'http://192.168.1.1/',
    'http://[::1]/',
    'http://localhost:3000/',
    'http://api.internal/',
    'ftp://1.1.1.1/file.txt',
    'https://user:secret@1.1.1.1/',
    'not-a-url'
  ];

  for (const url of blockedUrls) {
    await assert.rejects(() => security.assertSafePublicHttpUrl(url));
  }

  const publicV4 = await security.assertSafePublicHttpUrl('https://1.1.1.1/');
  assert.equal(publicV4.hostname, '1.1.1.1');
});

test('api/contact issues challenge token on GET and blocks fast submits, honeypots, Turnstile failure, and Redis 429', async () => {
  const originalFetch = globalThis.fetch;
  const savedEnv = {
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID
  };

  try {
    // 1. GET ?challenge=1 issues valid token
    const getRes = createMockRes();
    await contactHandler(
      createMockReq({ method: 'GET', url: '/api/contact?challenge=1' }),
      getRes
    );
    assert.equal(getRes.statusCode, 200);
    assert.equal(typeof getRes.jsonBody.challengeToken, 'string');

    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      throw new Error('Unexpected fetch call');
    };

    // 2. Honeypot trap blocks before external calls
    const hpRes = createMockRes();
    await contactHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.21' },
        body: {
          name: 'Bot User',
          email: 'bot@example.com',
          subject: 'Hello there',
          message: 'This is a sufficiently long spam test message.',
          website: 'http://spam.example',
          challengeToken: security.createChallengeToken(Date.now() - 5000)
        }
      }),
      hpRes
    );
    assert.equal(hpRes.statusCode, 400);
    assert.equal(fetchCalls, 0);

    // 3. <3s challenge blocks before external calls
    const fastRes = createMockRes();
    await contactHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.22' },
        body: {
          name: 'Fast Bot',
          email: 'fast@example.com',
          subject: 'Fast test',
          message: 'Submitted too fast without waiting three seconds.',
          challengeToken: security.createChallengeToken(Date.now() - 400)
        }
      }),
      fastRes
    );
    assert.equal(fastRes.statusCode, 400);
    assert.equal(fetchCalls, 0);

    // 4. Turnstile fail-closed blocks at 403 before Upstash/Resend/Telegram
    process.env.TURNSTILE_SECRET_KEY = 'test-turnstile-secret';
    let seenTurnstile = 0;
    globalThis.fetch = async (url) => {
      if (String(url).includes('turnstile')) {
        seenTurnstile += 1;
        return new Response(JSON.stringify({ success: false }), { status: 200 });
      }
      throw new Error(`Unexpected upstream call: ${url}`);
    };

    const tsFailRes = createMockRes();
    await contactHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.23' },
        body: {
          name: 'Blocked User',
          email: 'blocked@example.com',
          subject: 'Turnstile test',
          message: 'Attempting submission with invalid Turnstile token.',
          challengeToken: security.createChallengeToken(Date.now() - 6000),
          turnstileToken: 'bad-token'
        }
      }),
      tsFailRes
    );
    assert.equal(tsFailRes.statusCode, 403);
    assert.equal(seenTurnstile, 1);

    // 5. Mocked Upstash Redis returning IP count 4 (>3) triggers 429 before Resend/Telegram
    process.env.UPSTASH_REDIS_REST_URL = 'https://upstash.example.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'upstash-test-token';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.TELEGRAM_BOT_TOKEN = 'tg_token';
    process.env.TELEGRAM_CHAT_ID = '12345';

    let upstreamDeliveryCalls = 0;
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('turnstile')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      if (target.includes('upstash.example.test/pipeline')) {
        return new Response(
          JSON.stringify([
            { result: 4 },
            { result: 1 },
            { result: 2 },
            { result: 1 },
            { result: 1 },
            { result: 1 },
            { result: 'OK' }
          ]),
          { status: 200 }
        );
      }
      upstreamDeliveryCalls += 1;
      return new Response('{}', { status: 200 });
    };

    const rlRes = createMockRes();
    await contactHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.24' },
        body: {
          name: 'Spammy Visitor',
          email: 'spammy@example.com',
          subject: 'Rate limit check',
          message: 'Trying a fourth inquiry inside ten minutes window.',
          challengeToken: security.createChallengeToken(Date.now() - 8000),
          turnstileToken: 'valid-token'
        }
      }),
      rlRes
    );
    assert.equal(rlRes.statusCode, 429);
    assert.equal(upstreamDeliveryCalls, 0);

    // 6. Full valid request delivers via mocked Resend + Telegram and returns 200
    const deliveryTargets = [];
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('turnstile')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      if (target.includes('upstash.example.test/pipeline')) {
        return new Response(
          JSON.stringify([
            { result: 1 },
            { result: 1 },
            { result: 1 },
            { result: 1 },
            { result: 1 },
            { result: 1 },
            { result: 'OK' }
          ]),
          { status: 200 }
        );
      }
      deliveryTargets.push(target);
      return new Response(JSON.stringify({ id: 'msg_123', ok: true }), { status: 200 });
    };

    const okRes = createMockRes();
    await contactHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.25' },
        body: {
          name: 'Jane Founder',
          email: 'jane@founder.example',
          serviceTier: 'Web App & Launch Sprint ($250-$550)',
          projectUrl: 'https://app.founder.example',
          subject: 'Need CORS + headers hardening',
          message: 'Ran the 60s risk snapshot and need a scoped cleanup sprint.',
          challengeToken: security.createChallengeToken(Date.now() - 8000),
          turnstileToken: 'valid-token'
        }
      }),
      okRes
    );
    assert.equal(okRes.statusCode, 200);
    assert.equal(okRes.jsonBody.success, true);
    assert.ok(deliveryTargets.some((u) => u.includes('api.resend.com')));
    assert.ok(deliveryTargets.some((u) => u.includes('api.telegram.org')));
  } finally {
    globalThis.fetch = originalFetch;
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('api/quick-audit blocks SSRF targets, blocks private redirects, and scores passive findings safely', async () => {
  const originalFetch = globalThis.fetch;
  const savedEnv = {
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN
  };

  try {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    let fetchCount = 0;
    globalThis.fetch = async () => {
      fetchCount += 1;
      throw new Error('Should not fetch SSRF targets');
    };

    const ssrfRes = createMockRes();
    await quickAuditHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.41' },
        body: { url: 'http://169.254.169.254/latest/meta-data/' }
      }),
      ssrfRes
    );
    assert.equal(ssrfRes.statusCode, 400);
    assert.equal(fetchCount, 0);

    // Redirect to private metadata IP must be blocked before following
    const visitedUrls = [];
    globalThis.fetch = async (url) => {
      visitedUrls.push(String(url));
      return new Response('', {
        status: 302,
        headers: { location: 'http://169.254.169.254/latest/meta-data/' }
      });
    };

    const redirRes = createMockRes();
    await quickAuditHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.42' },
        body: { url: 'https://1.1.1.1/' }
      }),
      redirRes
    );
    assert.equal(redirRes.statusCode, 400);
    assert.match(redirRes.jsonBody.error, /Redirect target rejected/i);
    assert.equal(visitedUrls.some((u) => u.includes('169.254.169.254')), false);

    // Passive scan scoring + finding cap
    globalThis.fetch = async (url, init = {}) => {
      const target = String(url);
      if (init.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'access-control-allow-origin': 'https://untrusted-audit-check.example',
            'access-control-allow-credentials': 'true'
          }
        });
      }
      if (target.endsWith('/.git/HEAD')) {
        return new Response('ref: refs/heads/main\n', { status: 200 });
      }
      if (target.endsWith('/openapi.json')) {
        return new Response('{"openapi":"3.1.0"}', {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }
      return new Response('<html><head><title>App</title></head><body>ok</body></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' }
      });
    };

    const scanRes = createMockRes();
    await quickAuditHandler(
      createMockReq({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.43' },
        body: { url: 'https://1.1.1.1/' }
      }),
      scanRes
    );
    assert.equal(scanRes.statusCode, 200);
    assert.equal(scanRes.jsonBody.riskGrade, 'CRITICAL');
    assert.ok(scanRes.jsonBody.riskScore >= 75);
    assert.ok(scanRes.jsonBody.findings.length <= 5);
    assert.ok(scanRes.jsonBody.findings.some((f) => f.id === 'LIVE-CORS-01'));
    assert.ok(scanRes.jsonBody.findings.some((f) => f.id === 'LIVE-GIT-01'));
  } finally {
    globalThis.fetch = originalFetch;
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
