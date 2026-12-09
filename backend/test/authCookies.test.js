const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCookies, timingSafeEqualString } = require('../utils/cookies');

test('parseCookies parses cookie pairs and ignores malformed entries', () => {
  const parsed = parseCookies('schedula_refresh=abc.def; schedula_csrf=12345; badentry; empty=');
  assert.equal(parsed.schedula_refresh, 'abc.def');
  assert.equal(parsed.schedula_csrf, '12345');
  assert.equal(parsed.empty, '');
  assert.equal(parsed.badentry, undefined);
});

test('timingSafeEqualString compares matching and mismatched CSRF tokens safely', () => {
  assert.equal(timingSafeEqualString('token123', 'token123'), true);
  assert.equal(timingSafeEqualString('token123', 'token124'), false);
  assert.equal(timingSafeEqualString('token123', 'short'), false);
  assert.equal(timingSafeEqualString('', ''), false);
  assert.equal(timingSafeEqualString(undefined, 'token123'), false);
});
