// Lists FAIL / BLOCKED / ERROR standalone TC results (TC/*/_result.json) with their failing checks, for bug triage.
// usage: node tc_triage.mjs [evidenceRoot] [--json]
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '../../../retests/gulfair_reissue_ne6_2026-12-14');
const TC = path.join(ROOT, 'TC'); const out = [];
const cnt = {};
for (const d of fs.readdirSync(TC).sort()) {
  const f = path.join(TC, d, '_result.json'); if (!fs.existsSync(f)) { out.push({ d, verdict: 'NO RESULT' }); continue; }
  const r = JSON.parse(fs.readFileSync(f, 'utf8')); cnt[r.verdict] = (cnt[r.verdict] || 0) + 1;
  if (/PASS$|^N\/A/.test(r.verdict) && !r.checks.some(k => k.verdict === 'FAIL')) continue;
  out.push({ d, verdict: r.verdict, summary: r.summary, fails: r.checks.filter(k => k.verdict !== 'PASS' && k.verdict !== 'INFO').map(k => `[${k.verdict}] ${k.endpoint}/${k.category}: ${k.name} :: ${String(k.detail).slice(0, 220)}`), pnrs: r.pnrs.map(p => `${p.pnr}:${p.voided ? 'v' : 'ACTIVE'}`).join(',') });
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ cnt, out }, null, 1));
else { console.log(JSON.stringify(cnt)); for (const o of out) { console.log(`\n## ${o.d}  ${o.verdict}  ${o.pnrs || ''}\n   ${String(o.summary || '').slice(0, 200)}`); for (const x of o.fails || []) console.log('   ' + x); } }
