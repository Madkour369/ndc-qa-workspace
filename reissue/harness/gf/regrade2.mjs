// QC regrades after reviewing the evidence (2026-12-14). Each change keeps the original verdict in the detail text.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve('../../../retests/gulfair_reissue_ne6_2026-12-14');
const RULES = [
  { cases: ['GF-POS-13', 'GF-POS-14'], name: /ticketed booking is changeable|Reshop returns offers/, to: 'INFO', why: 'by design: the API states "TPConnects does not exchange orders with ancillaries" (BUSINESS_CONFLICT) and Eligibility consistently returns isChangeable false for bookings with a seat or paid bag', caseVerdict: 'BLOCKED', summary: 'BLOCKED by design: Gulf Air (TPConnects) bookings holding a seat or paid ancillary cannot be exchanged; Eligibility isChangeable false and Reshop 409 BUSINESS_CONFLICT "TPConnects does not exchange orders with ancillaries".' },
  { cases: ['GF-VAL-01'], name: /unserved route DXB-JFK/, to: 'INFO', why: 'test assumption wrong: Gulf Air serves DXB-JFK via BAH (GF91 BAH-JFK), so offers are expected' },
  { cases: ['GF-VAL-02'], name: /inbound date before outbound date rejected/, to: 'PASS', why: 'rejected with a descriptive 409 BUSINESS_CONFLICT ("Each journey must depart on or after the previous one"), consistent with the other business-rule rejections; no supplier call' },
];
for (const r of RULES) for (const id of r.cases) {
  const rf = path.join(ROOT, id, '_result.json'); const R = JSON.parse(fs.readFileSync(rf, 'utf8')); let n = 0;
  for (const k of R.checks) if (r.name.test(k.name) && !/\[QC regrade/.test(k.detail)) { k.detail = `${k.detail} [QC regrade ${k.verdict} -> ${r.to}: ${r.why}]`; k.verdict = r.to; n++; }
  if (r.caseVerdict) { R.verdict = r.caseVerdict; R.summary = r.summary; }
  else if (R.verdict === 'FAIL' && !R.checks.some(k => k.verdict === 'FAIL')) R.verdict = 'PASS';
  R.obs.push(`QC regrade: ${n} check(s) -> ${r.to} (${r.why}).`);
  fs.writeFileSync(rf, JSON.stringify(R, null, 1));
  const cm = path.join(ROOT, id, '_chain.md'); let md = fs.readFileSync(cm, 'utf8');
  md = md.replace(/- \*\*Verdict: [^*]+\*\*/, `- **Verdict: ${R.verdict}**`).replace(/## Checks[\s\S]*?\n## Chain/, ['## Checks', '', '| # | Endpoint | Category | Check | Verdict | Detail |', '|---|---|---|---|---|---|', ...R.checks.map((k, i) => `| ${i + 1} | ${k.endpoint} | ${k.category} | ${k.name}${k.ref ? ` (${k.ref})` : ''} | ${k.verdict} | ${k.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} |`), '', '## Chain'].join('\n'));
  if (r.caseVerdict) md = md.replace(/(- \*\*Verdict: [^*]+\*\*\n)- [^\n]*/, `$1- ${R.summary}`);
  fs.writeFileSync(cm, md);
  console.log(id, n, '->', r.to, '| case verdict', R.verdict);
}
