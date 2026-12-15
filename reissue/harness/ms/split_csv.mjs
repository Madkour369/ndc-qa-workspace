// Writes the EgyptAir Split test-case CSV (spec) or the results CSV (after a run) from split_cases.mjs + <root>/<case>/_result.json.
// usage: node split_csv.mjs spec <root>     -> <root>/egyptair_split_test_cases.csv
//        node split_csv.mjs results <root>  -> <root>/egyptair_split_test_results.csv
import fs from 'node:fs'; import path from 'node:path';
import { CASES } from './split_cases.mjs';
const [mode, rootArg] = process.argv.slice(2);
const ROOT = path.resolve(rootArg || '../../../retests/egyptair_split_ne5_2026-12-15');
const q = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const write = (file, head, rows) => { fs.writeFileSync(path.join(ROOT, file), '﻿' + [head, ...rows].map(r => r.map(q).join(',')).join('\r\n') + '\r\n'); console.log(`${file}: ${rows.length} rows`); };
if (mode === 'spec') {
  write('egyptair_split_test_cases.csv', ['TC_ID', 'ADO_TC_Ref (#66441)', 'Area', 'Type', 'Priority', 'Title', 'Preconditions', 'Steps', 'Test_Data', 'Expected_Result (split-capable supplier)', 'Expected_Result (supplier without split support)', 'Cleanup', 'Supplier', 'Environment'],
    CASES.map(c => [c.id, c.ado, c.area, c.type, c.priority, c.title, c.pre, c.steps, c.data, c.expected, c.expectedNoSplit, c.cleanup, 'EgyptAir (MS), credentialsSelector EGY', 'ne-5 Container App']));
} else if (mode === 'results') {
  const rows = CASES.map(c => {
    const f = path.join(ROOT, c.id, '_result.json');
    if (!fs.existsSync(f)) return [c.id, c.type, c.title, 'NOT RUN', '', '', '', '', '', '', '', '', ''];
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    const verdict = r.verdict === 'INFO' ? 'N/A' : r.verdict;
    const failed = r.checks.filter(k => k.verdict === 'FAIL').map(k => `${k.name} => ${k.detail}`).join(' || ');
    const cids = r.rows.filter(x => !/^(A_|B_)?(Search|FareConfirm|AddPassengerDetails|Book|Hold|Retrieve)$/.test(x.step)).map(x => `${x.step}=${x.cid}`).join('; ');
    const lat = r.rows.map(x => `${x.step} ${x.status} ${x.ms}ms`).join('; ');
    const dur = Math.round((Date.parse(r.end) - Date.parse(r.start)) / 1000);
    return [c.id, c.type, c.title, verdict, r.summary, `${r.checks.filter(k => k.verdict === 'PASS').length}/${r.checks.length}`, failed, r.start, r.end, dur, cids, lat, r.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided/cancelled' : 'ACTIVE'})`).join(', ')];
  });
  write('egyptair_split_test_results.csv', ['TC_ID', 'Type', 'Title', 'Verdict', 'Summary', 'Checks passed', 'Failed checks (actual)', 'Start (UTC)', 'End (UTC)', 'Duration (s)', 'Correlation IDs (test steps)', 'Calls: step HTTP latency', 'PNRs'], rows);
  const tally = {}; for (const r of rows) tally[r[3]] = (tally[r[3]] || 0) + 1; console.log(JSON.stringify(tally));
} else console.log('usage: node split_csv.mjs spec|results <root>');
