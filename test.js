const assert = require('node:assert/strict')
const {decodeBase32, importSecret, totp} = require('./totp.js')

async function test() {
  // Public RFC 6238 Appendix B test fixture, truncated to six digits.
  const bytes = decodeBase32('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
  const key = await importSecret(bytes)
  for (const [seconds, expected] of [
    [59,'287082'], [1111111109,'081804'], [1111111111,'050471'],
    [1234567890,'005924'], [2000000000,'279037'], [20000000000,'353130']
  ]) assert.equal(await totp(key, seconds * 1000), expected)
  assert.equal(await totp(key, 59999), '287082')
  assert.notEqual(await totp(key, 60000), '287082')
  assert.throws(() => decodeBase32('0000000000000000'))
  console.log('All checks passed')
}
test()
