# VerifySafe

Offline six-digit authenticator for TOTP accounts using HMAC-SHA1 and a 30-second interval.

Download and extract the project, then open **index.html** in a modern browser. Keep both JavaScript files beside it. Try the demo for a random practice key, or enter the Base32 manual setup key from a compatible service. Confirm setup on that service and keep its recovery codes somewhere safe.

The app uses the device clock. Enable automatic time if codes fail. It makes no network requests and has no persistent key storage. Clear the key when finished. Copied codes can remain in clipboard history. Keep a separate secure backup of your setup key and never commit it.

This is an educational project without an independent security audit. Avoid relying on it as your only way into an account.

## Tests

Run `node test.js` with Node 22 or newer. Tests cover all six SHA-1 examples from [RFC 6238 Appendix B](https://www.rfc-editor.org/rfc/rfc6238#appendix-B), a time boundary and malformed input.
