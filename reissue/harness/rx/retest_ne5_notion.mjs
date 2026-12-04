// Build the Notion sections for the ne5 retest: one "[Retest 2026-12-04 on ne5]" section per RXQC-2..27 page.
// Output: reports/riyadhair_ne5_retest_2026-12-04_notion.json. Leak-scanned against the real secrets of BOTH state files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { L, st, WS } from './cfg.mjs';
const REP = path.join(WS, 'reports');
const R = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne5_retest_2026-12-04.json'), 'utf8'));
const fixedLike = (s) => /^(FIXED|WORKS AS DESIGNED|UNBLOCKED: PASS|STILL PASS|NOT REPRODUCED)/.test(s);
const next = (r) => {
  if (fixedLike(r.result)) return '**FLAGGED FOR QC-OWNER REVIEW: looks fixed / as designed on ne5.** Status left unchanged; closing is the QC owner\'s decision.';
  if (/^PARTLY FIXED/.test(r.result)) return 'Partly fixed on ne5: QC owner to review the remaining part. Status left unchanged.';
  if (/^CONFIRMED ON ne5/.test(r.result)) return 'Confirmed on ne5 as the developer asked (supplier behaviour per dev). QC owner to decide: accept as supplier behaviour or keep open. Status left unchanged.';
  if (/^(STILL FAILING|DIFFERS|NOT DEPLOYED|UNBLOCKED: FAIL|CHANGED: amounts)/.test(r.result)) return 'Still reproduces on ne5: back to the developer with the evidence above. Status left unchanged.';
  if (/^UNCHANGED/.test(r.result)) return 'Behaviour unchanged on ne5; stays out of scope. Status left unchanged.';
  return 'Status left unchanged.';
};
const section = (r) => [
  `## [Retest 2026-12-04 on ne5] ${r.result}`,
  `**Env:** [Env: ne5] ${R.host} · supplier RiyadhAir · credentialsSelector KSA · ${r.http.length ? "fresh PNR created for this case and voided the same day" : "no PNR created (no request sent)"} · run by QC automation (masked).`,
  `**Result:** ${r.result}. ${r.note}`,
  `**HTTP:** ${r.http.length ? r.http.join(', ') : 'no request sent'}  ·  **Correlation IDs:** ${r.cids.length ? r.cids.slice(0, 12).map(c => '`' + c + '`').join(' ') + (r.cids.length > 12 ? ` (+${r.cids.length - 12} more in the evidence file)` : '') : 'n/a'}`,
  `**Developer position (comments up to 2026-12-04):** ${r.dev}`,
  `**Next step:** ${next(r)}${r.evidence ? ` Local evidence: \`${r.evidence}\`.` : ''}`,
  ...(r.excerpt ? ['```json', r.excerpt, '```'] : []),
].join('\n');
const retest = R.rows.map(r => ({ id: r.id, pageId: r.pageId, result: r.result, content: L.maskText(section(r)) }));

// ---------- leak scan (both state files) ----------
const out = { retest };
const text = JSON.stringify(out);
const secrets = []; const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(['api key', fs.readFileSync(kf, 'utf8').trim()]);
const states = [st, ...['rx_ne7_state.json', 'rx_ne7_state_20261204.json'].map(f => path.join(os.homedir(), '.ndc', f)).filter(fs.existsSync).map(f => JSON.parse(fs.readFileSync(f, 'utf8')))];
for (const s of states) for (const b of Object.values(s.bookings || {})) { if (b.bookingToken) secrets.push(['bookingToken', b.bookingToken]); if (b.surName) secrets.push(['surname', b.surName]); for (const t of b.tickets || []) if (t.n) secrets.push(['ticket', t.n]); }
const GIVEN = ['Ahmed', 'Omar', 'Khaled', 'Youssef', 'Hassan', 'Tarek', 'Karim', 'Samir', 'Nabil', 'Adam', 'Ali', 'Hamza', 'Ziad', 'Malek', 'Yassin', 'Fares', 'Selim', 'Rami', 'Taha', 'Eyad', 'Nour', 'Badr', 'Jad', 'Amr', 'Fadi', 'Sami', 'Wael', 'Automation'];
const leaks = [...new Set(secrets.filter(([, v]) => v && v.length >= 5 && text.includes(v)).map(([k]) => k))];
if (GIVEN.some(n => new RegExp(`\\b${n}\\b`).test(text))) leaks.push('passenger name');
if (/\b\d{3}-?\d{10}\b/.test(text)) leaks.push('ticket-like number');
if (leaks.length) { console.log('LEAK CHECK FAILED', leaks); process.exit(2); }
fs.writeFileSync(path.join(REP, 'riyadhair_ne5_retest_2026-12-04_notion.json'), JSON.stringify(out, null, 1));
console.log('notion payload OK', retest.length, 'sections; leak check OK (', secrets.length, 'secrets )');
for (const r of retest) console.log(r.id, r.content.length);
