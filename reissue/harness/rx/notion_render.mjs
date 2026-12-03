// Render Notion page bodies from riyadhair_ne7_bug_items.json and scan local evidence for secrets.
// Usage: node notion_render.mjs scan | node notion_render.mjs <caseId,...>  (prints {properties, content} JSON for create-pages)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { st, EV_DIR, WS } from './cfg.mjs';
const items = JSON.parse(fs.readFileSync(path.join(WS, 'reports', 'riyadhair_ne7_bug_items.json'), 'utf8')).items;
export function body(i) {
  const h = ['## Developer payloads (masked)', `Local evidence folder: \`${i.evidenceDir}\``, 'API key, bookingToken, PCC/agency ids, ticket numbers and passenger names are masked. Large bodies are shown as a focused view; the local file has the full masked body.'];
  if (!i.calls.length) h.push('', `No request was sent for this case. Reason: ${i.note}`);
  i.calls.forEach((c, n) => h.push('', `### ${n + 1}. ${c.endpoint} · HTTP ${c.status} · Correlation ID ${c.cid}`, `Files: \`${c.files[0]}\`, \`${c.files[1]}\``, 'Request:', '```json', c.req, '```', 'Response:', '```json', c.res, '```'));
  return h.join('\n');
}
const arg = process.argv[2] || '';
if (arg === 'scan') {
  const secrets = []; const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(fs.readFileSync(kf, 'utf8').trim());
  for (const b of Object.values(st.bookings)) { if (b.bookingToken) secrets.push(b.bookingToken); if (b.surName) secrets.push(b.surName); for (const t of b.tickets || []) if (t.n) secrets.push(t.n); }
  let files = 0, hits = 0; const xml = /<(?:[\w-]+:)?(GivenName|Surname|OrgID|TicketNumber)(?:\s[^>]*)?>([^<]*)</g;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { files++; const s = fs.readFileSync(p, 'utf8'); for (const v of secrets) if (v.length >= 5 && s.includes(v)) { hits++; console.log('SECRET in', path.relative(EV_DIR, p)); } for (const m of s.matchAll(xml)) if (m[2] && m[2] !== '<masked>') { hits++; console.log('XML value in', path.relative(EV_DIR, p), m[1]); } } } };
  walk(EV_DIR); for (const f of ['riyadhair_ne7_results.md', 'riyadhair_ne7_results.csv', 'riyadhair_ne7_bug_items.json']) { files++; const s = fs.readFileSync(path.join(WS, 'reports', f), 'utf8'); for (const v of secrets) if (v.length >= 5 && s.includes(v)) { hits++; console.log('SECRET in', f); } }
  const pl = fs.readFileSync(path.join(WS, 'riyadhair_ne7_pnr_log.md'), 'utf8'); files++; for (const v of secrets) if (v.length >= 5 && pl.includes(v)) { hits++; console.log('SECRET in pnr log'); }
  console.log(`scan: ${files} files, ${secrets.length} secret values, ${hits} hits`);
} else if (arg) {
  const want = arg.split(',');
  console.log(JSON.stringify(items.filter(i => want.includes(i.caseId)).map(i => ({ properties: { Title: i.title, Status: i.notionStatus, Severity: i.severity, Type: i.type, Step: i.step, Environment: 'ne9', PNR: i.pnr, 'date:Found on:start': '2026-12-02', 'date:Found on:is_datetime': 0, 'Steps to reproduce': i.steps, Expected: i.expected, Actual: i.actual }, content: body(i) }))));
}
