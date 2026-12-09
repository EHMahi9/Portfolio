const test = require('node:test');
const assert = require('node:assert/strict');
const dns = require('node:dns/promises');
const https = require('node:https');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const security = require('../api/_lib/security');
const audit = require('../api/quick-audit');
const contact = require('../api/contact');

function response() {
  return {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

function environment(t, values) {
  for (const [key, value] of Object.entries(values)) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
}

test('rejects restricted literals and every mixed DNS result', async (t) => {
  for (const ip of ['127.0.0.1', '10.0.0.1', '100.64.0.1', '169.254.0.1', '172.16.0.1',
    '192.168.0.1', '224.0.0.1', '0.0.0.0', '::', '::1', 'fd00::1', 'fe80::1',
    'ff02::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '2001:db8::1']) {
    assert.equal(security.isPrivateIpAddress(ip), true, ip);
  }
  assert.equal(security.isPrivateIpAddress('::ffff:8.8.8.8'), false);
  assert.equal(security.isPrivateIpAddress('2606:4700::1111'), false);
  t.mock.method(dns, 'lookup', async (_host, options) => {
    assert.deepEqual(options, { all: true });
    return [{ address: '8.8.8.8', family: 4 }, { address: '::ffff:7f00:1', family: 6 }];
  });
  await assert.rejects(security.assertSafePublicHttpUrl('https://example.test'), /restricted/);
  await assert.rejects(security.assertSafePublicHttpUrl('http://[::ffff:7f00:1]'), /Private IP/);
});

test('audit rejects nonstandard ports before touching the quota backend', async (t) => {
  environment(t, { UPSTASH_REDIS_REST_URL: 'https://redis.test', UPSTASH_REDIS_REST_TOKEN: 'mock' });
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected fetch'); });
  const result = await audit({ method: 'POST', body: { url: 'https://example.test:8443' } }, response());
  assert.equal(result.code, 400);
  assert.match(result.body.error, /standard/);
  assert.equal(fetch.mock.callCount(), 0);
});

test('pinned requests preserve host, cap streamed bytes and time out during headers or body', async (t) => {
  const target = { url: new URL('https://example.test/'), address: '8.8.8.8', family: 4 };
  let phase = 'bytes';
  let stream;
  let destroyed;
  t.mock.method(https, 'request', (url, options) => {
    assert.equal(url.hostname, 'example.test');
    assert.equal(options.headers.Host, 'example.test');
    options.lookup(url.hostname, { all: true }, (error, addresses) => {
      assert.ifError(error);
      assert.deepEqual(addresses, [{ address: '8.8.8.8', family: 4 }]);
    });
    const request = new EventEmitter();
    request.destroy = () => { destroyed = true; };
    request.end = () => {
      if (phase === 'headers') return;
      stream = new PassThrough();
      stream.headers = {};
      request.emit('response', stream);
      if (phase === 'bytes') {
        stream.write(Buffer.alloc(128 * 1024));
        stream.write(Buffer.alloc(1));
      }
    };
    return request;
  });
  await assert.rejects(security.requestPinned(target), /128 KiB/);
  assert.equal(stream.destroyed, true);
  phase = 'headers';
  destroyed = false;
  await assert.rejects(security.requestPinned(target, {}, 15), { name: 'AbortError' });
  assert.equal(destroyed, true);
  phase = 'body';
  await assert.rejects(security.requestPinned(target, {}, 15), { name: 'AbortError' });
  assert.equal(stream.destroyed, true);
});

const validLead = { name: 'Test Person', email: 'test@example.test', subject: 'Inquiry',
  message: 'This is a valid test inquiry.' };

test('contact validates fields before checking production challenge configuration', async (t) => {
  environment(t, {
    NODE_ENV: 'production',
    VERCEL_ENV: 'production',
    CONTACT_CHALLENGE_SECRET: undefined,
    TURNSTILE_SECRET_KEY: undefined,
    RESEND_API_KEY: undefined,
    TELEGRAM_BOT_TOKEN: undefined,
  });
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected fetch'); });
  const invalid = await contact({ method: 'POST', body: { ...validLead, projectUrl: 'https://[' } }, response());
  assert.equal(invalid.code, 400);
  assert.match(invalid.body.error, /project URL/);
  assert.equal((await contact({ method: 'POST', body: validLead }, response())).code, 503);
  assert.equal((await contact({ method: 'GET', query: { challenge: '1' } }, response())).code, 503);
  assert.equal(fetch.mock.callCount(), 0);
});

test('rejects replay and verifies configured Turnstile hostname', async (t) => {
  environment(t, { CONTACT_CHALLENGE_SECRET: 'offline-test', TURNSTILE_SECRET_KEY: 'mock',
    TURNSTILE_EXPECTED_HOSTNAME: 'example.test', UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined });
  const challenge = security.verifyChallengeToken(security.createChallengeToken(Date.now() - 4000));
  assert.equal(await security.consumeChallenge(challenge), true);
  assert.equal(await security.consumeChallenge(challenge), false);
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({
    success: true, hostname: 'different.test'
  }) }));
  assert.equal((await security.verifyTurnstile('token', '8.8.8.8')).ok, false);
});

test('prefers trusted IP headers and fails closed on Redis command errors', async (t) => {
  assert.equal(security.getClientIp({ headers: {
    'x-real-ip': '8.8.8.8, 1.1.1.1', 'x-vercel-forwarded-for': '9.9.9.9', 'x-forwarded-for': '2.2.2.2'
  } }), '8.8.8.8');
  environment(t, { UPSTASH_REDIS_REST_URL: 'https://redis.test', UPSTASH_REDIS_REST_TOKEN: 'mock' });
  t.mock.method(globalThis, 'fetch', async (_url, options) => ({
    ok: true, json: async () => JSON.parse(options.body).map(() => ({ error: 'mock failure' }))
  }));
  assert.equal((await security.enforceRateLimits({ ip: '8.8.8.8' })).unavailable, true);
});

test('failed delivery does not record a duplicate and successful delivery does', async (t) => {
  environment(t, { CONTACT_CHALLENGE_SECRET: 'offline-test', VERCEL_ENV: undefined,
    TURNSTILE_SECRET_KEY: undefined, RESEND_API_KEY: undefined, TELEGRAM_BOT_TOKEN: 'mock',
    TELEGRAM_CHAT_ID: 'mock', UPSTASH_REDIS_REST_URL: undefined, UPSTASH_REDIS_REST_TOKEN: undefined });
  const lead = { ...validLead, email: 'delivery@example.test', message: 'a'.repeat(5000) };
  let delivered = false;
  const log = t.mock.method(console, 'error', () => {});
  const fetch = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const { text } = JSON.parse(options.body);
    assert.match(text, /\[Message truncated for Telegram\]$/);
    assert.ok(!text.includes('8.8.8.8'));
    return { status: delivered ? 200 : 502, ok: delivered, json: async () => ({ ok: true }) };
  });
  const request = () => contact({ method: 'POST', socket: { remoteAddress: '8.8.8.8' },
    body: { ...lead, challengeToken: security.createChallengeToken(Date.now() - 4000) } }, response());
  assert.equal((await request()).code, 502);
  assert.deepEqual(log.mock.calls[0].arguments, ['Telegram delivery status', 502]);
  delivered = true;
  assert.equal((await request()).code, 200);
  assert.equal((await request()).code, 429);
  assert.equal(fetch.mock.callCount(), 2);
});

test('audit revalidates redirect DNS and never connects to a restricted target', async (t) => {
  environment(t, { UPSTASH_REDIS_REST_URL: undefined, UPSTASH_REDIS_REST_TOKEN: undefined });
  const dnsLookup = t.mock.method(dns, 'lookup', async (host) => [
    { address: host === 'start.example.test' ? '8.8.8.8' : '100.64.0.1', family: 4 }
  ]);
  const connect = t.mock.method(https, 'request', (url) => {
    assert.equal(url.hostname, 'start.example.test');
    const request = new EventEmitter();
    request.end = () => {
      const redirect = new PassThrough();
      redirect.statusCode = 302;
      redirect.headers = { location: 'https://redirect.example.test/' };
      request.emit('response', redirect);
      redirect.end();
    };
    return request;
  });
  const result = await audit({ method: 'POST', socket: { remoteAddress: '1.1.1.1' },
    body: { url: 'https://start.example.test' } }, response());
  assert.equal(result.code, 400);
  assert.match(result.body.error, /Redirect target rejected/);
  assert.equal(dnsLookup.mock.callCount(), 2);
  assert.equal(connect.mock.callCount(), 1);
});
