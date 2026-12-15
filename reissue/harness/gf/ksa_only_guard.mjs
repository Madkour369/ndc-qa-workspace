// KSA-only guard (Gulf Air ne6 KSA retest, 2026-12-15). Preload with: node --import ./ksa_only_guard.mjs <script>
// Blocks, before it leaves the machine, any request whose body names the UAE or EGY credentialsSelector
// (any casing, padding or combination). Blocked attempts are appended to $KSA_GUARD_LOG and surface in the case as a network error.
import fs from 'node:fs';
const LOG = process.env.KSA_GUARD_LOG;
const real = globalThis.fetch;
const BAD = /credentialsSelector\\?"\s*:\s*\\?"[^"\\]*(UAE|EGY)/i;
globalThis.fetch = async (url, init = {}) => {
  const body = typeof init.body === 'string' ? init.body : '';
  if (BAD.test(body)) {
    const m = body.match(/credentialsSelector\\?"\s*:\s*\\?"([^"\\]*)/i);
    if (LOG) fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), url: String(url), selector: m?.[1] ?? '?', blocked: true }) + '\n');
    throw new Error(`KSA-only guard: request with credentialsSelector ${JSON.stringify(m?.[1] ?? '?')} blocked (not sent)`);
  }
  return real(url, init);
};
