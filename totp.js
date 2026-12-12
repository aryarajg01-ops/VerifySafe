function decodeBase32(input) {
  const text = input.replace(/[\s-]/g, '').toUpperCase()
  const raw = text.replace(/=+$/, '')
  const padding = (8 - raw.length % 8) % 8
  if (!/^[A-Z2-7]+$/.test(raw) || ![0,1,3,4,6].includes(padding) ||
      (text !== raw && text.length !== raw.length + padding)) throw Error('Invalid Base32')
  let buffer = 0, bits = 0
  const bytes = []
  for (const char of raw) {
    buffer = (buffer << 5) | 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(char)
    bits += 5
    if (bits >= 8) {
      bits -= 8
      bytes.push((buffer >>> bits) & 255)
    }
  }
  if (bytes.length < 10 || (buffer & ((1 << bits) - 1))) throw Error('Invalid key')
  return Uint8Array.from(bytes)
}

function importSecret(bytes) {
  return crypto.subtle.importKey('raw', bytes, {name:'HMAC', hash:'SHA-1'}, false, ['sign'])
}

async function totp(key, milliseconds) {
  const counter = new DataView(new ArrayBuffer(8))
  counter.setBigUint64(0, BigInt(Math.floor(milliseconds / 30000)))
  const mac = new DataView(await crypto.subtle.sign('HMAC', key, counter))
  const offset = mac.getUint8(19) & 15
  const number = mac.getUint32(offset) & 0x7fffffff
  return String(number % 1000000).padStart(6, '0')
}

if (typeof module !== 'undefined') module.exports = {decodeBase32, importSecret, totp}
