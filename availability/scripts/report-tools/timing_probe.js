// Probe per-report timing coverage: CSV Executed_At_UTC + embedded trace at/ms.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
function parseCSV(t) {
  t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  const h = rows.shift(); return rows.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
const pairs = {
  'amadeus_master_qa_report.html': 'amadeus_master_test_cases.csv',
  'galileo_master_qa_report.html': 'galileo_master_test_cases.csv',
  'sabre_master_qa_report.html': 'sabre_master_test_cases.csv',
  'sabre_atpco_master_qa_report.html': 'sabre_atpco_master_test_cases.csv',
  'galileo_availability_qa_report.html': 'galileo_availability_deep_test_cases.csv',
  'amadeus_retest_and_regression_report.html': 'amadeus_retest_master_cases.csv',
  'galileo_retest_and_regression_report.html': 'galileo_retest_master_cases.csv',
  'sabre_atpco_retest_and_regression_report.html': 'sabre_atpco_retest_master_cases.csv',
  'sabre_ndc_retest_and_regression_report.html': 'sabre_ndc_retest_master_cases.csv',
  'amadeus_retest_round2_report.html': 'amadeus_retest_round2_cases.csv',
  'galileo_retest_round2_report.html': 'galileo_retest_round2_cases.csv',
  'sabre_atpco_retest_round2_report.html': 'sabre_atpco_retest_round2_cases.csv',
  'sabre_ndc_retest_round2_report.html': 'sabre_ndc_retest_round2_cases.csv',
};
for (const [html, csv] of Object.entries(pairs)) {
  const rows = parseCSV(fs.readFileSync(path.join(dir, csv), 'utf8'));
  const ts = rows.map(r => Date.parse(r.Executed_At_UTC || '')).filter(x => !isNaN(x)).sort((a, b) => a - b);
  const days = [...new Set(ts.map(t => new Date(t).toISOString().slice(0, 10)))];
  const st = {}; rows.forEach(r => st[r.Status] = (st[r.Status] || 0) + 1);
  // largest gaps between consecutive executions
  const gaps = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => b - a).slice(0, 3).map(g => Math.round(g / 60000) + 'm');
  const span = ts.length ? Math.round((ts[ts.length - 1] - ts[0]) / 60000) : 0;
  // trace-level timing in the HTML
  const h = fs.readFileSync(path.join(dir, html), 'utf8');
  const tracesAt = (h.match(/"at":"20\d\d-[^"]+"/g) || []).length, tracesMs = (h.match(/"ms":\d+/g) || []).length;
  console.log(`${html}\n   csv rows=${rows.length} withTimestamp=${ts.length} days=${days.join('|')} span=${span}min topGaps=${gaps.join(',')}\n   statuses=${JSON.stringify(st)} | html trace at=${tracesAt} ms=${tracesMs}`);
}
