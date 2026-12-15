// Summary of the AmadeusNDC split + reissue run (ne7, 2026-12-15): verdict per case, PNRs still active,
// orphan Amadeus orders from Book 409 "119", held PNRs. Writes _summary.json in the evidence root.
// usage: node summarize_am.mjs [root]
import fs from 'fs';
import path from 'path';
import { CASES as CAT } from './split_cases_am.mjs';
const ROOT = path.resolve(process.argv[2] || '../../../retests/amadeusndc_split_ne7_2026-12-15');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const cases = [], active = [], held = [], voided = [], orphans = [];
for (const c of CAT) {
  const rf = path.join(ROOT, c.id, '_result.json');
  if (!fs.existsSync(rf)) { cases.push({ id: c.id, verdict: 'NOT RUN', title: c.title }); continue; }
  const r = read(rf);
  const fails = r.checks.filter(k => k.verdict === 'FAIL').map(k => k.name);
  cases.push({ id: c.id, verdict: r.verdict, title: c.title, area: c.area, priority: c.priority, summary: r.summary, fails, regraded: r.regradedVerdict || null, start: r.start });
  for (const p of r.pnrs) {
    const row = { case: c.id, pnr: p.pnr, gdsPNR: p.gdsPNR, mode: p.mode, exchanged: !!p.exchanged, cleanup: p.cleanup ? `${p.cleanup.action} ${p.cleanup.status}${p.cleanup.err ? ' ' + p.cleanup.err.slice(0, 90) : ''}; after ${p.cleanup.after}` : '' };
    if (p.voided) voided.push(row); else if (p.mode === 'Hold') held.push(row); else active.push(row);
  }
}
// orphan orders: every Book 409 whose error carries an OrderRetrieve for a created order (119 UNABLE TO RETRIEVE PNR)
const walk = (d) => { for (const f of fs.readdirSync(d)) { const q = path.join(d, f); if (fs.statSync(q).isDirectory()) walk(q); else if (/_Book_req_res\.json$/.test(f)) {
  const j = read(q); const s = JSON.stringify(j.response || '');
  if (j.httpStatus === 409 && /UNABLE TO RETRIEVE PNR/.test(s)) orphans.push({ orderId: (s.match(/OrderID>(SM[0-9A-Z]+)/) || [])[1] || '?', at: j.executedAtUtc, cid: j.correlationId, ms: j.durationMs, file: path.relative(ROOT, q).replace(/\\/g, '/') });
} } };
walk(ROOT);
orphans.sort((a, b) => a.at.localeCompare(b.at));
// the held CAP-04 PNRs got a post-run Void attempt (409 ATC REFUND NOT AUTHORIZED); they expire with the hold
const tally = cases.reduce((m, c) => (m[c.verdict] = (m[c.verdict] || 0) + 1, m), {});
const out = { at: new Date().toISOString(), root: ROOT, tally, cases, active, held, voidedCount: voided.length, orphans,
  possibleOrphan: 'AM-RI-04 attempt 1: worker stopped by QC while Book was in flight (14:12 UTC); see _blocked_attempts/AM-RI-04_worker_stopped/README.md' };
fs.writeFileSync(path.join(ROOT, '_summary.json'), JSON.stringify(out, null, 1));
console.log('tally', JSON.stringify(tally));
console.log('active (exchanged, Void refused):', active.map(a => `${a.pnr}(${a.case})`).join(', '));
console.log('held:', held.map(a => `${a.pnr}(${a.case})`).join(', '));
console.log('voided:', voided.length, '| orphan orders:', orphans.length);
for (const c of cases.filter(c => c.verdict !== 'PASS')) console.log(`${c.id} ${c.verdict}${c.regraded ? ' [' + c.regraded + ']' : ''} :: ${(c.fails.join(' / ') || c.summary || '').slice(0, 230)}`);
