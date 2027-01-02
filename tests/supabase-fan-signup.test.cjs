const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('web-app/lib/supabase-client.js', 'utf8');

function client(fetch) {
  const window = { supabase: { createClient: () => ({}) } };
  vm.runInNewContext(source, { window, fetch });
  return window.goatDB;
}

test('fan signup needs an explicit opt-in before sending a request', async () => {
  let calls = 0;
  const db = client(() => { calls++; });
  for (const input of [{}, {consent: false}, {consent: null}, {consent: 'true'}, {consent: 1}]) {
    const result = await db.saveFan({email: 'qa@example.invalid', ...input});
    assert.equal(result.ok, false);
    assert.match(result.error, /consent/i);
  }
  assert.equal(calls, 0);
});

test('guest signup succeeds with an empty response and no fan read', async () => {
  const calls = [];
  const db = client(async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 201 };
  });
  const result = await db.saveFan({email: 'qa@example.invalid', consent: true});
  assert.equal(result.ok, true);
  assert.equal('fan' in result, false);
  assert.equal(calls.length, 1);
  const {url, options} = calls[0];
  assert.equal(new URL(url).pathname, '/rest/v1/fans');
  assert.equal(options.method, 'POST');
  assert.equal(options.headers.Prefer, 'return=minimal');
  assert.equal(JSON.parse(options.body).consent, true);
});

test('rejected signup never reports success', async () => {
  const db = client(async () => ({ok: false, status: 403, text: async () => 'denied'}));
  assert.equal((await db.saveFan({email: 'qa@example.invalid', consent: true})).ok, false);
});
