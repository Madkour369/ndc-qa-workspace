// Builds the #66441 coverage map for the Gulf Air ne6 run: each CSV test case -> Gulf Air harness case(s) or a reason it was not run;
// each ADO test case -> endpoint-level mapping. Writes _coverage_66441.json and _coverage_66441.md in the evidence root.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.argv[2] || '../../../retests/gulfair_reissue_ne6_2026-12-14');
const A = path.join(ROOT, 'story_66441_attachments');
function parse(s) { s = s.replace(/^﻿/, ''); const rows = []; let r = [], f = '', q = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; } else f += c; } if (f || r.length) { r.push(f); rows.push(r); } const h = rows.shift(); return rows.filter(x => x.length > 5).map(x => Object.fromEntries(h.map((k, i) => [k, x[i] ?? '']))); }
const rows = parse(fs.readFileSync(path.join(A, '66441_Reissue_TestCases_All.csv'), 'utf8'));
const results = fs.readdirSync(ROOT).filter(d => /^GF-/.test(d) && fs.existsSync(path.join(ROOT, d, '_result.json'))).map(d => JSON.parse(fs.readFileSync(path.join(ROOT, d, '_result.json'), 'utf8')));
const byCsv = {}; for (const r of results) for (const id of r.csv) (byCsv[id] ||= []).push(`${r.id} (${r.verdict})`);
// checks that cite a CSV id in their ref also count
for (const r of results) for (const k of r.checks) for (const id of (k.ref.match(/TC-RI-[A-Z]+-[A-Z]*-?\d+|FLOW-V2-RI-[\w-]+/g) || [])) { (byCsv[id] ||= []); const tag = `${r.id} (${k.verdict})`; if (!byCsv[id].some(x => x.startsWith(r.id))) byCsv[id].push(tag); }
const NA = [
  [/^TC-RI-SPLIT|^FLOW-V2-RI-03$/, 'N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested'],
  [/^TC-RI-LOOKUP|^TC-RI-SEC-04$/, 'N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01)'],
  [/^TC-RI-SEARCH-BND-0[345]$/, 'Not run: needs passengers whose age crosses the INF/CHD limit between the booked and the new date'],
  [/^TC-RI-COMMIT-NEG-04$|^TC-RI-REVIEW-BND-02$/, 'Not run: needs 5-30 minute waits between Reprice and Exchange'],
  [/^TC-RI-COMMIT-NEG-(05|10|11)$|^TC-RI-NFR-02$/, 'N/A: needs supplier-side fault injection (price change, timeout, malformed response)'],
  [/^TC-RI-COMMIT-NEG-12$|^TC-RI-COMMIT-VAL-0[12]$/, 'N/A: V2 Exchange takes no form of payment in the request'],
  [/^TC-RI-DT-BIZ-1[23]$/, 'N/A on staging: needs a partly flown booking (R12) or asynchronous ticketing (R13)'],
  [/^TC-RI-VOID-BND-01$/, 'Not run: needs the void window (end of day) to pass'],
  [/^TC-RI-PRICING-BIZ-(09|10)$/, 'N/A: discount business rule not defined (PO decision pending)'],
  [/^TC-RI-CAP-04$/, 'Not run: a supplier without the Reissue interface was out of the Gulf Air scope'],
  [/^TC-RI-SEARCH-NEG-06$/, 'Not run: no sold-out booking class available on staging'],
  [/^TC-RI-SEARCH-BND-02$/, 'Not run: original flight at D+1 not booked (reissue cut-off not configured for Gulf Air)'],
  [/^TC-RI-REPEAT-NEG-05$/, 'Partly: after a reissue only the PNR is addressable (no ticket selection in Reshop); superseded-offer reuse covered by GF-COM-01'],
  [/^TC-RI-NFR-01$/, 'Covered by the per-endpoint latency table (min/avg/p95/max) in the reports'],
  [/^TC-RI-NFR-0[35]$/, 'Covered by the post-run error-shape scan of all calls (TransactionId, casing, raw supplier payloads) and the response-field checks'],
  [/^TC-RI-SEC-0[89]$/, 'Covered by the raw-supplier-payload checks (GF-CAP-02, GF-NEG-01, GF-VAL-01) and the post-run error-body scan'],
  [/^TC-RI-SEC-06$/, 'Partly: invalid/absent x-api-key on Exchange in GF-SEC-01 (key not changed mid-flow)'],
  [/^TC-RI-REG-03$/, 'Covered: Void of never-reissued tickets in the probe (QQDVNT, QOIPBO) and GF-COM-02'],
  [/^FLOW-V2-RI-PW-/, 'Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2)'],
  [/^TC-RI-DT-BIZ-07$/, 'Covered: trip-type change OW->RT rejected with 409 BUSINESS_CONFLICT in GF-VAL-01 (Reshop_OW_to_RT_trip_type_change)'],
  [/^TC-RI-RETRIEVE-INT-02$/, 'Covered: Gulf Air reissues in place (same PNR, no separate Reissue PNR); the post-exchange Retrieve in GF-POS-01..17 shows the new tickets only'],
  [/^TC-RI-REG-01$/, 'Covered: V2 Book + Retrieve run in every case (UAE, KSA; EGY fails, GF-BUG-13)'],
  [/^TC-RI-SEARCH-VAL-02$/, 'Partly: Reshop response echoes supplier only (no credentialsSelector/pnr/passengers to compare)'],
];
const out = rows.map(r => { const id = r.ID; const hit = byCsv[id]; const na = NA.find(([re]) => re.test(id));
  return { id, scope: r.Scope, cat: r.Category, title: r.Title, cov: hit?.length ? `Executed: ${hit.join(', ')}` : na ? na[1] : 'Not mapped' }; });
const status = (c) => c.startsWith('Executed') ? 'executed' : c.startsWith('Covered') ? 'covered-other' : c.startsWith('Partly') ? 'partly' : c.startsWith('N/A') ? 'n/a' : c.startsWith('Not run') ? 'not-run' : 'unmapped';
const summary = out.reduce((a, r) => { const s = status(r.cov); a[s] = (a[s] || 0) + 1; return a; }, {}); summary.covered = (summary.executed || 0) + (summary['covered-other'] || 0) + (summary.partly || 0);
// ADO test cases (child Test Case items of #66441)
const wi = JSON.parse(fs.readFileSync(path.join(A, '_story_66441_workitems.json'), 'utf8'));
const tcs = wi.filter(x => x.type === 'Test Case');
const EPMAP = [[/\[Eligibility\]/i, 'Eligibility', ['GF-POS-01', 'GF-BIZ-01', 'GF-NEG-01']], [/\[Reshop\]/i, 'Reshop', ['GF-POS-01..17', 'GF-VAL-01', 'GF-VAL-02', 'GF-NEG-01']], [/\[Re-?Price\]/i, 'Reprice', ['GF-POS-01..17', 'GF-NEG-01', 'GF-COM-01']], [/\[Exchange\]/i, 'Exchange', ['GF-POS-01..17', 'GF-COM-01', 'GF-COM-02', 'GF-NEG-01']], [/\[Retrieve|Retrieve after/i, 'Retrieve after reissue', ['GF-POS-01..17']], [/\[Void\]/i, 'Void', ['GF-POS-01', 'GF-COM-02']], [/\[Split\]/i, 'Split (N/A)', []], [/\[SeatMap\]|\[Seat\]/i, 'SeatMap', ['GF-POS-13']], [/\[Flow/i, 'Flow', ['GF-POS-01', 'GF-POS-12', 'GF-POS-15']], [/Security|api-key|x-api-key/i, 'Security', ['GF-SEC-01']]];
const ado = tcs.map(x => { const m = EPMAP.find(([re]) => re.test(x.title)); return { id: x.id, state: x.state, title: x.title, ep: m ? m[1] : 'General (Response/Request)', cases: m ? m[2] : ['GF-POS-01', 'GF-VAL-01'] }; });
const adoSummary = ado.reduce((a, x) => { a[x.ep] = (a[x.ep] || 0) + 1; return a; }, {});
fs.writeFileSync(path.join(ROOT, '_coverage_66441.json'), JSON.stringify({ total: out.length, adoTotal: ado.length, summary, adoSummary, rows: out, ado }, null, 1));
const md = ['# #66441 coverage map (Gulf Air ne6 run, 2026-12-14)', '', `User Story #66441 is "Implement Oman Air Reissue". Its generic Reissue test cases were applied to Gulf Air.`, '', `CSV test cases: ${out.length}. Status: ${JSON.stringify(summary)}`, '',
  '| ID | Scope | Category | Title | Coverage on Gulf Air |', '|---|---|---|---|---|', ...out.map(r => `| ${r.id} | ${r.scope} | ${r.cat} | ${r.title.replace(/\|/g, '/').slice(0, 150)} | ${r.cov.replace(/\|/g, '/')} |`), '',
  `## ADO Test Case children (${ado.length})`, '', 'Mapped at endpoint level by the tag in the title (not executed one by one; the Gulf Air cases exercise the same endpoint behaviour).', '', `Counts: ${JSON.stringify(adoSummary)}`, '',
  '| ADO | State | Endpoint tag | Gulf Air cases | Title |', '|---|---|---|---|---|', ...ado.map(x => `| ${x.id} | ${x.state} | ${x.ep} | ${x.cases.join(', ') || 'N/A'} | ${x.title.replace(/\|/g, '/').slice(0, 150)} |`), ''].join('\n');
fs.writeFileSync(path.join(ROOT, '_coverage_66441.md'), md);
console.log(JSON.stringify({ total: out.length, summary, adoTotal: ado.length, adoSummary, unmapped: out.filter(r => r.cov === 'Not mapped').map(r => r.id) }));
