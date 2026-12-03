// Build the run report (MD + CSV), classify FAILs (spec vs inferred) and export minimal masked evidence per failing case.
import fs from 'node:fs';
import path from 'node:path';
import { L, st, EV_DIR, WS } from './cfg.mjs';
const TC = process.argv[2];
const rows = [];
for (const f of fs.readdirSync(TC).filter(f => f.endsWith('.xlsx.txt'))) {
  if (/AC-04|AC-10/.test(f)) continue;
  const folder = f.split('__')[0];
  for (const line of fs.readFileSync(path.join(TC, f), 'utf8').split('\n')) {
    const c = line.split(' | '); if (!/^(TC|FLOW)-/.test(c[0])) continue;
    rows.push({ id: c[0].trim(), folder, title: (c[5] || '').trim(), expected: (c[11] || '').trim(), spec: (c[12] || '').trim(), notes: (c[13] || '').trim(), status: (c[14] || '').trim() });
  }
}
// Markdown catalogue files (same columns as the .xlsx sheets), e.g. TestCases/Integration/Lifecycle_Seat_Ancillary_Reissue.md (TC-LIFE).
for (const md of ['Integration/Lifecycle_Seat_Ancillary_Reissue.md']) {
  const f = path.join(WS, 'TestCases', md); if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const c = line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(' | '); if (!/^(TC|FLOW)-/.test(c[0])) continue;
    rows.push({ id: c[0].trim(), folder: md.split('/')[0], title: (c[5] || '').trim(), expected: (c[11] || '').trim(), spec: (c[12] || '').trim(), notes: (c[13] || '').trim(), status: (c[14] || '').trim() });
  }
}
const cat = new Map(rows.map(r => [r.id, r]));
const isInferredNote = (n) => { const m = n.match(/Source:\s*([A-Z]+)/); return m ? m[1] === 'INFERRED' : false; };
const results = Object.values(st.results);
const edge = results.filter(r => r.id.startsWith('RX-EDGE'));
const cls = (r) => r.status !== 'FAIL' ? '' : (r.id.startsWith('RX-EDGE') || r.inferredFail || isInferredNote(cat.get(r.id)?.notes || '')) ? 'INFERRED' : 'SPEC';
const notRun = rows.filter(r => !st.results[r.id]);
const log = fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l));

// ---- evidence: one request + one response per endpoint (last clean call for the case) ----
for (const r of results.filter(x => x.status !== 'PASS')) {
  const dir = path.join(EV_DIR, r.id); fs.mkdirSync(dir, { recursive: true });
  let calls = st.failCalls?.[r.id]?.length ? st.failCalls[r.id] : log.filter(c => c.case === r.id);
  if (!calls.length && r.cids) calls = log.filter(c => r.cids.includes(c.correlationId));
  const SHARED = { 'TC-RESHOP-BIZ-10': 'SHARED-A-RESHOP' }; // verdict taken from a shared call logged under another case label
  if (!calls.length && SHARED[r.id]) calls = log.filter(c => c.case === SHARED[r.id]);
  const byEp = new Map(); for (const c of calls) if (c?.route) byEp.set(c.route.split('/').slice(-2).join('_'), c);
  let i = 1; const idx = [];
  for (const [ep, c] of byEp) { const p = `${String(i++).padStart(2, '0')}_${ep}`; fs.writeFileSync(path.join(dir, `${p}_request.json`), L.maskText(JSON.stringify(c.req ?? null, null, 2))); fs.writeFileSync(path.join(dir, `${p}_response.json`), L.maskText(JSON.stringify({ status: c.status, correlationId: c.correlationId, body: c.res }, null, 2))); idx.push(`${p}: HTTP ${c.status}, CorrelationId ${c.correlationId}`); }
  fs.writeFileSync(path.join(dir, 'README.md'), L.maskText(`# ${r.id} (${cls(r)})\n\n${r.note}\n\n${idx.map(x => '- ' + x).join('\n')}\n`));
}

// ---- report ----
const esc = (s) => L.maskText(String(s ?? '')).replace(/\|/g, '/').replace(/\n/g, ' ');
const cnt = (arr, s) => arr.filter(r => r.status === s).length;
const suite = results.filter(r => !r.id.startsWith('RX-EDGE'));
const md = [
  `# RiyadhAir / KSA Reissue run on ne7: results (${L.TODAY.toISOString().slice(0, 10)})`, '',
  `Host ${L.BASE}. Suite: active Reissue cases + AC-03 (AC-04, AC-10 pending, not run). Plus ${edge.length} RX-EDGE cases (reissue/TestCases/RiyadhAir_Edge).`, '',
  `| Set | Cases | PASS | FAIL (spec) | FAIL (inferred) | BLOCKED |`, '|---|---|---|---|---|---|',
  `| Suite (catalogue ${rows.length}) | ${suite.length} | ${cnt(suite, 'PASS')} | ${suite.filter(r => cls(r) === 'SPEC').length} | ${suite.filter(r => cls(r) === 'INFERRED').length} | ${cnt(suite, 'BLOCKED')} |`,
  `| RX-EDGE | ${edge.length} | ${cnt(edge, 'PASS')} | 0 | ${edge.filter(r => r.status === 'FAIL').length} | ${cnt(edge, 'BLOCKED')} |`, '',
  notRun.length ? `Catalogue rows without a result: ${notRun.map(r => r.id).join(', ')}` : 'Every catalogue row has a result.', '',
  '## All results', '', '| ID | Result | Class | Note |', '|---|---|---|---|',
  ...results.sort((a, b) => a.id.localeCompare(b.id)).map(r => `| ${r.id} | ${r.status} | ${cls(r)} | ${esc(r.note).slice(0, 400)}${r.obs ? ' (obs: ' + esc(r.obs).slice(0, 200) + ')' : ''} |`), '',
];
const out = path.join(WS, 'reports'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'riyadhair_ne7_results.md'), md.join('\n'));
fs.writeFileSync(path.join(out, 'riyadhair_ne7_results.csv'), L.maskText(['id,result,class,title,note', ...results.map(r => [r.id, r.status, cls(r), cat.get(r.id)?.title || '', r.note].map(x => `"${String(x ?? '').replace(/"/g, '""')}"`).join(','))].join('\n')));
console.log('catalogue', rows.length, 'results', results.length, 'notRun', notRun.map(r => r.id).join(','));
for (const r of results.filter(x => x.status !== 'PASS')) console.log(r.status, cls(r), r.id, '::', L.maskText(r.note).slice(0, 230));
