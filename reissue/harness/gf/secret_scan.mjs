// Credential scan for the Gulf Air run: evidence folder + generated reports. Prints file:line and the KIND only, never the value.
// usage: NDC_API_KEY=... node secret_scan.mjs <dir-or-file> [...]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const known = [];
const add = (v, kind) => { v = (v || '').trim(); if (v.length >= 8) known.push([v, kind]); };
add(process.env.NDC_API_KEY, 'staging x-api-key value');
for (const [f, k] of [['ado_pat.txt', 'ADO PAT'], ['notion_token', 'Notion token']]) { try { add(fs.readFileSync(path.join(os.homedir(), '.ndc', f), 'utf8'), k); } catch { } }
const RX = [
  [/"x-api-key"\s*:\s*"(?!<redacted>|<masked>|<absent>|\{\{)[^"]{6,}"/i, 'x-api-key header value'],
  [/"bookingToken"\s*:\s*"(?!<masked|<redacted|\{\{)[^"]{12,}"/, 'bookingToken value'],
  [/\bBearer\s+(?!<masked>)[A-Za-z0-9._~+\/-]{20,}/, 'Bearer token'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/, 'JWT'],
  [/<(?:\w+:)?(IATANumber|IATA_Number|AgencyID|PseudoCityID|AgentUserID|TravelAgentID|OrgID)>(?!<masked>|\s*<)[^<]{2,}</, 'agency/agent id in XML'],
  [/<(?:\w+:)?(apiKey|secretKey|Password)[^>]*>(?!\*\*\*|<masked>)[^<]{3,}</, 'supplier security-header credential'],
  [/\bntn_[A-Za-z0-9]{20,}|\bsecret_[A-Za-z0-9]{30,}/, 'Notion token pattern'],
];
const files = [];
const walk = (p) => { const s = fs.statSync(p); if (s.isDirectory()) for (const f of fs.readdirSync(p)) walk(path.join(p, f)); else if (/\.(json|jsonl|md|html|txt|log|csv|mjs|js)$/i.test(p)) files.push(p); };
for (const a of process.argv.slice(2)) walk(path.resolve(a));
const hits = [];
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((ln, i) => { for (const [v, k] of known) if (ln.includes(v)) hits.push([f, i + 1, k]); for (const [re, k] of RX) if (re.test(ln)) hits.push([f, i + 1, k]); });
}
const by = {}; for (const [f, , k] of hits) { const key = `${path.relative(process.cwd(), f)} :: ${k}`; by[key] = (by[key] || 0) + 1; }
console.log(JSON.stringify({ files: files.length, findings: hits.length, knownValuesChecked: known.map(k => k[1]) }));
for (const [k, n] of Object.entries(by)) console.log(`${n}x ${k}`);
process.exitCode = hits.length ? 1 : 0;
