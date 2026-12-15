// Writes the AmadeusNDC Split + Reissue test-case CSV (spec) or the results CSV (after a run) from split_cases.mjs + <root>/<case>/_result.json.
// usage: node split_csv_am.mjs spec <root>     -> <root>/amadeusndc_split_reissue_test_cases.csv
//        node split_csv_am.mjs results <root>  -> <root>/amadeusndc_split_reissue_test_results.csv
import fs from 'node:fs'; import path from 'node:path';
import { CASES } from './split_cases_am.mjs';
const [mode, rootArg] = process.argv.slice(2);
const ROOT = path.resolve(rootArg || '../../../retests/amadeusndc_split_ne7_2026-12-15');
const BUGS = { // case -> Notion cards (Issue Tracking, 2026-12-15, assigned to Abdelrahman Said); existing cards commented
  "AM-SPL-CAP-01": "AMS-BUG-07 (Search taxesAndFees [])", "AM-SPL-CAP-02": "AMS-BUG-05", "AM-SPL-CAP-04": "AMS-BUG-09",
  "AM-SPL-POS-01": "AMS-BUG-05", "AM-SPL-POS-02": "AMS-BUG-05", "AM-SPL-POS-03": "AMS-BUG-02, AMS-BUG-04", "AM-SPL-POS-04": "observation: swagger says an infant moves with its adult; API requires listing both (clarify, no card)",
  "AM-SPL-POS-05": "AMS-BUG-05", "AM-SPL-POS-06": "AMS-BUG-02, AMS-BUG-04", "AM-SPL-POS-07": "AMS-BUG-05", "AM-SPL-POS-08": "AMS-BUG-07, BLOCKED-8 (comment)", "AM-SPL-POS-09": "AMS-BUG-07, BLOCKED-8 (comment)",
  "AM-SPL-POS-10": "AMS-BUG-07, BLOCKED-8 (comment)", "AM-SPL-POS-11": "AMS-BUG-03, AMS-BUG-04, AMS-BUG-07", "AM-SPL-POS-12": "AMS-BUG-05", "AM-SPL-POS-13": "AMS-BUG-05", "AM-SPL-POS-15": "AMS-BUG-07, BLOCKED-8 (comment)",
  "AM-SPL-NEG-11": "AMS-BUG-01", "AM-SPL-NEG-12": "AMS-BUG-01, AMS-BUG-02, AMS-BUG-04", "AM-SPL-NEG-15": "blocked by AMS-BUG-06", "AM-SPL-NEG-16": "AMS-BUG-10", "AM-SPL-NEG-18": "AMS-BUG-04",
  "AM-SPL-NEG-19": "existing card: Eligibility 500 with another credentialsSelector (comment)", "AM-SPL-NEG-24": "AMS-BUG-04", "AM-SPL-NEG-31": "AMS-BUG-01", "AM-SPL-E2E-02": "AMS-BUG-07, BLOCKED-8 (comment)",
  "AM-RI-01": "AMS-BUG-07, BLOCKED-11 (comment), BLOCKED-8 (comment)", "AM-RI-02": "AMS-BUG-07", "AM-RI-03": "AMS-BUG-07", "AM-RI-04": "AMS-BUG-08", "AM-RI-06": "AMS-BUG-07", "AM-RI-07": "AMS-BUG-07, BLOCKED-11 (comment)",
  "AM-RI-08": "AMS-BUG-07", "AM-RI-09": "AMS-BUG-07", "AM-RI-10": "AMS-BUG-07" };
const q = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const write = (file, head, rows) => { fs.writeFileSync(path.join(ROOT, file), '﻿' + [head, ...rows].map(r => r.map(q).join(',')).join('\r\n') + '\r\n'); console.log(`${file}: ${rows.length} rows`); };
if (mode === 'spec') {
  write('amadeusndc_split_reissue_test_cases.csv', ['TC_ID', 'ADO_TC_Ref (#66441)', 'Area', 'Type', 'Priority', 'Title', 'Preconditions', 'Steps', 'Test_Data', 'Expected_Result (split-capable supplier)', 'Expected_Result (supplier without split support)', 'Cleanup', 'Supplier', 'Environment'],
    CASES.map(c => [c.id, c.ado, c.area, c.type, c.priority, c.title, c.pre, c.steps, c.data, c.expected, c.expectedNoSplit, c.cleanup, 'AmadeusNDC (Air Cairo SM), credentialsSelector EGY', 'ne7 Container App']));
} else if (mode === 'results') {
  const rows = CASES.map(c => {
    const f = path.join(ROOT, c.id, '_result.json');
    if (!fs.existsSync(f)) return [c.id, c.type, c.title, 'NOT RUN', '', '', '', '', '', '', '', '', '', BUGS[c.id] || '', ''];
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    const verdict = r.verdict === 'INFO' ? 'N/A' : r.verdict;
    const failed = r.checks.filter(k => k.verdict === 'FAIL').map(k => `${k.name} => ${k.detail}`).join(' || ');
    const cids = r.rows.filter(x => !/^(A_|B_)?(Search|FareConfirm|AddPassengerDetails|Book|Hold|Retrieve)$/.test(x.step)).map(x => `${x.step}=${x.cid}`).join('; ');
    const lat = r.rows.map(x => `${x.step} ${x.status} ${x.ms}ms`).join('; ');
    const dur = Math.round((Date.parse(r.end) - Date.parse(r.start)) / 1000);
    return [c.id, c.type, c.title, verdict, r.summary, `${r.checks.filter(k => k.verdict === 'PASS').length}/${r.checks.length}`, failed, r.start, r.end, dur, cids, lat, r.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided/cancelled' : p.mode === 'Hold' ? 'ON HOLD until expiry' : 'ACTIVE (reissued, Void refused)'})`).join(', '), BUGS[c.id] || '', r.regradedVerdict || ''];
  });
  write('amadeusndc_split_reissue_test_results.csv', ['TC_ID', 'Type', 'Title', 'Verdict', 'Summary', 'Checks passed', 'Failed checks (actual)', 'Start (UTC)', 'End (UTC)', 'Duration (s)', 'Correlation IDs (test steps)', 'Calls: step HTTP latency', 'PNRs', 'Notion bug(s)', 'Re-graded'], rows);
  const tally = {}; for (const r of rows) tally[r[3]] = (tally[r[3]] || 0) + 1; console.log(JSON.stringify(tally));
} else console.log('usage: node split_csv_am.mjs spec|results <root>');
