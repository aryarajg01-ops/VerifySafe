const el = id => document.getElementById(id)
let key, period, generation = 0

function clearSession() {
  generation++
  key = period = undefined
  el('secret').value = el('digits').textContent = el('message').textContent = ''
  el('active').hidden = true
  el('setup').hidden = false
}

async function tick() {
  const now = Date.now()
  el('clock').textContent = new Date(now).toLocaleTimeString()
  if (!key) return
  const left = 30 - now % 30000 / 1000
  el('timer').textContent = Math.ceil(left) + 's left'
  el('bar').value = left
  const step = Math.floor(now / 30000)
  if (period === step) return
  period = step
  const session = generation
  el('digits').textContent = ''
  el('copy').textContent = 'Copy code'
  try {
    const code = await totp(key, now)
    if (session === generation && period === step && Math.floor(Date.now()/30000) === step)
      el('digits').textContent = code.slice(0,3) + ' ' + code.slice(3)
  } catch {
    if (session === generation) {
      clearSession()
      el('message').textContent = 'Could not generate a code. Check browser support for Web Crypto.'
    }
  }
}

async function start(demo) {
  const input = el('secret').value
  clearSession()
  const session = generation
  try {
    if (!window.crypto?.subtle) throw Error()
    const bytes = demo ? crypto.getRandomValues(new Uint8Array(20)) : decodeBase32(input)
    const imported = await importSecret(bytes)
    if (session !== generation) return
    key = imported
    el('heading').textContent = demo ? 'Demo code' : 'Verification code'
    el('hint').textContent = demo ? 'This random key is for practice only.' : 'Enter these six digits on the service that gave you the key.'
    el('setup').hidden = true
    el('active').hidden = false
    tick()
  } catch {
    el('message').textContent = window.crypto?.subtle ? 'Check the Base32 key. Use at least 16 characters from A–Z and 2–7.' : 'Open in a browser with Web Crypto enabled.'
  }
}

el('setup').onsubmit = event => { event.preventDefault(); start(false) }
el('demo').onclick = () => start(true)
el('clear').onclick = clearSession
el('copy').onclick = async () => {
  const value = el('digits').textContent.replace(' ', '')
  if (!value || period !== Math.floor(Date.now()/30000)) return tick()
  try {
    await navigator.clipboard.writeText(value)
    el('copy').textContent = 'Copied'
  } catch {
    el('message').textContent = 'Select the digits and copy manually.'
  }
}
window.addEventListener('pagehide', clearSession)
document.addEventListener('visibilitychange', tick)
setInterval(tick, 250)
tick()
