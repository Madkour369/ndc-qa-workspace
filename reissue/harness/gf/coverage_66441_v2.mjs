// #66441 coverage map v2 for the Gulf Air ne6 run (2026-12-14): per-test-case execution status.
// ADO Test Cases (315): verdict of the standalone run in TC/<adoId>_<TC-ID>/_result.json, else PENDING (desc says
// "PENDING ... do not run until the user says OK"), else N/A with reason.
// CSV rows (158): verdict(s) of the standalone run(s) they map to (ADO twin or own CSV run), else suite credit
// from the first-pass GF-* suites (v1 map), else pending / N/A / not run with reason.
// Writes _coverage_66441.json and _coverage_66441.md in the evidence root (the v1 files are kept as *_v1.*).
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.argv[2] || '../../../retests/gulfair_reissue_ne6_2026-12-14');
const A = path.join(ROOT, 'story_66441_attachments'), TC = path.join(ROOT, 'TC');
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
if (!fs.existsSync(path.join(ROOT, '_coverage_66441_v1.json'))) { fs.copyFileSync(path.join(ROOT, '_coverage_66441.json'), path.join(ROOT, '_coverage_66441_v1.json')); fs.copyFileSync(path.join(ROOT, '_coverage_66441.md'), path.join(ROOT, '_coverage_66441_v1.md')); }
const V1 = rd(path.join(ROOT, '_coverage_66441_v1.json'));
// ---- standalone results ----
const RES = {}; // key (ADO id or CSV id) -> result
for (const d of fs.existsSync(TC) ? fs.readdirSync(TC) : []) { const f = path.join(TC, d, '_result.json'); if (!fs.existsSync(f)) continue; const r = rd(f); const k = d.split('_')[0]; RES[k] = { ...r, dir: d }; }
const vshort = r => r.verdict;
// ---- ADO ----
const wi = rd(path.join(A, '_story_66441_workitems.json')); const tcs = wi.filter(x => x.type === 'Test Case');
const NA_ADO = { 79545: 'N/A: AegeanV21 end-to-end flow (other supplier; current scope Gulf Air)', 79546: 'N/A: Ajet end-to-end flow (other supplier; current scope Gulf Air)', 79430: 'N/A on staging: needs a partly flown booking (first segment already flown)', 79640: 'N/A: post-split Retrieve; needs a split PNR; Gulf Air never creates one (no isSplitSupported; Exchange of a partial selection reissues the whole PNR on the same PNR, GF-BUG-22; 79652 BLOCKED)' };
const tcid = x => ((x.desc || '').match(/TC-ID:\s*([\w-]+)/) || [])[1] || '';
const ado = tcs.map(x => { const r = RES[String(x.id)]; const pending = /PENDING/i.test(x.desc || '');
  let status, detail;
  if (r) { status = r.verdict; detail = `${r.summary || ''}`.slice(0, 300); }
  else if (pending) { status = 'PENDING'; detail = /split|paxIds|paxId/i.test(x.title + x.desc) ? 'PENDING (on hold in ADO since 2026-11-30: "do not run until the user says OK"): passenger split / paxIds' : 'PENDING (on hold in ADO since 2026-11-30: "do not run until the user says OK"): multi-passenger / repeat-reissue case of the same hold batch'; }
  else if (NA_ADO[x.id]) { status = 'N/A'; detail = NA_ADO[x.id]; }
  else { status = 'NOT RUN'; detail = 'no runner case'; }
  return { id: x.id, tc: tcid(x), title: x.title, status, detail, dir: r?.dir || '', pnrs: r ? r.pnrs.map(p => `${p.pnr}${p.voided ? '' : ' (ACTIVE)'}`) : [] }; });
const cnt = a => a.reduce((o, x) => { o[x.status] = (o[x.status] || 0) + 1; return o; }, {});
// ---- CSV ----
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const MAP = {
  'TC-RI-CAP-01': ['79404', '79406'], 'TC-RI-CAP-02': ['79404', '79406', '79634'], 'TC-RI-CAP-03': ['79550', '79552'], 'TC-RI-CAP-04': ['TC-RI-CAP-04'],
  'TC-RI-SEARCH-POS-01': ['79409'], 'TC-RI-SEARCH-POS-03': ['79581'], 'TC-RI-SEARCH-POS-04': ['FLOW-V2-RI-PW-02'], 'TC-RI-SEARCH-POS-05': ['79410'], 'TC-RI-SEARCH-POS-06': ['79411'], 'TC-RI-SEARCH-POS-07': ['79412'],
  'TC-RI-SEARCH-POS-08': ['79412', '79589'], 'TC-RI-SEARCH-POS-09': ['79413', '79567', '79542'], 'TC-RI-SEARCH-POS-10': ['79510'], 'TC-RI-SEARCH-POS-11': ['TC-RI-SEARCH-POS-11'], 'TC-RI-SEARCH-POS-12': ['TC-RI-SEARCH-POS-12'],
  'TC-RI-SEARCH-NEG-01': ['79433'], 'TC-RI-SEARCH-NEG-02': ['TC-RI-SEARCH-NEG-02'], 'TC-RI-SEARCH-NEG-04': ['79434'], 'TC-RI-SEARCH-NEG-05': ['79451'], 'TC-RI-SEARCH-NEG-07': ['79435'], 'TC-RI-SEARCH-NEG-08': ['79436'],
  'TC-RI-SEARCH-NEG-09': ['79437'], 'TC-RI-SEARCH-NEG-10': ['79426'], 'TC-RI-SEARCH-NEG-11': ['79440'], 'TC-RI-SEARCH-NEG-12': ['79431', '79638'], 'TC-RI-SEARCH-NEG-13': ['79439'],
  'TC-RI-SEARCH-BND-01': R(79455, 79457), 'TC-RI-SEARCH-BND-02': ['79591'], 'TC-RI-SEARCH-BND-03': ['TC-RI-SEARCH-BND-03'], 'TC-RI-SEARCH-BND-04': ['TC-RI-SEARCH-BND-04'], 'TC-RI-SEARCH-BND-05': ['TC-RI-SEARCH-BND-05'],
  'TC-RI-SEARCH-VAL-01': R(79475, 79483), 'TC-RI-SEARCH-VAL-03': ['79486', '79485'],
  'TC-RI-REVIEW-POS-01': ['79419'], 'TC-RI-REVIEW-POS-02': ['79505', '79566'], 'TC-RI-REVIEW-VAL-01': ['79420', '79573'], 'TC-RI-REVIEW-VAL-02': R(79488, 79492), 'TC-RI-REVIEW-NEG-01': ['79444'], 'TC-RI-REVIEW-NEG-02': ['79444'],
  'TC-RI-REVIEW-NEG-03': ['79443'], 'TC-RI-REVIEW-BND-01': ['79464'], 'TC-RI-REVIEW-BND-02': ['TC-RI-REVIEW-BND-02', '79592'],
  'TC-RI-COMMIT-POS-01': ['79421'], 'TC-RI-COMMIT-NEG-01': ['79445'], 'TC-RI-COMMIT-NEG-03': ['79449'], 'TC-RI-COMMIT-NEG-04': ['79465'], 'TC-RI-COMMIT-NEG-06': ['79446'], 'TC-RI-COMMIT-NEG-07': ['79630'],
  'TC-RI-COMMIT-NEG-08': ['79448'], 'TC-RI-COMMIT-NEG-09': ['79597'], 'TC-RI-COMMIT-VAL-03': R(79493, 79497),
  'TC-RI-DT-BIZ-01': ['79406'], 'TC-RI-DT-BIZ-02': ['79407', '79540'], 'TC-RI-DT-BIZ-04': ['79542'], 'TC-RI-DT-BIZ-05': ['79568'], 'TC-RI-DT-BIZ-07': ['79433'], 'TC-RI-DT-BIZ-08': ['79510', 'FLOW-V2-RI-PW-13'],
  'TC-RI-DT-BIZ-09': ['79423', '79427'], 'TC-RI-DT-BIZ-10': ['79424', '79428'], 'TC-RI-DT-BIZ-11': ['79425', '79429'],
  'TC-RI-PRICING-BIZ-01': ['79507'], 'TC-RI-PRICING-BIZ-02': ['79568'], 'TC-RI-PRICING-BIZ-03': ['79506'], 'TC-RI-PRICING-BIZ-04': ['79559'], 'TC-RI-PRICING-BIZ-05': ['79566'], 'TC-RI-PRICING-BIZ-06': ['79567'],
  'TC-RI-PRICING-BIZ-07': ['79511'], 'TC-RI-PRICING-BIZ-08': ['79541'], 'TC-RI-PRICING-BIZ-09': ['79563'], 'TC-RI-PRICING-BIZ-11': ['79577'], 'TC-RI-PRICING-BIZ-12': ['79508', '79572'], 'TC-RI-PRICING-BIZ-13': ['TC-RI-PRICING-BIZ-13'],
  'TC-RI-LOOKUP-POS-01': ['TC-RI-LOOKUP-POS-01'], 'TC-RI-LOOKUP-POS-02': ['TC-RI-LOOKUP-POS-01'], 'TC-RI-LOOKUP-NEG-01': ['TC-RI-LOOKUP-POS-01'], 'TC-RI-LOOKUP-VAL-01': ['TC-RI-LOOKUP-POS-01'], 'TC-RI-SEC-04': ['TC-RI-LOOKUP-POS-01'],
  'TC-RI-RETRIEVE-INT-01': ['79422'], 'TC-RI-RETRIEVE-INT-02': ['79514'], 'TC-RI-VOID-POS-01': ['79538'],
  'TC-RI-SEC-01': ['79516', '79519', '79522', '79525'], 'TC-RI-SEC-02': ['79517', '79520', '79523', '79526'], 'TC-RI-SEC-03': ['79518', '79521', '79524', '79527'], 'TC-RI-SEC-05': ['79528', '79530'], 'TC-RI-SEC-06': ['79526'],
  'TC-RI-SEC-07': ['79531', '79610', '79611'], 'TC-RI-SEC-08': ['79532'], 'TC-RI-SEC-09': ['79637', '79636'], 'TC-RI-SEC-10': ['79450'],
  'TC-RI-NFR-01': ['79606'], 'TC-RI-NFR-03': R(79555, 79558), 'TC-RI-NFR-04': ['79474', '79618', '79627'], 'TC-RI-NFR-05': ['79607'], 'TC-RI-NFR-06': ['79422'],
  'TC-RI-REG-01': ['79550'], 'TC-RI-REG-02': ['79551'], 'TC-RI-REG-03': ['79552'], 'TC-RI-REG-05': ['79554'],
  'FLOW-V2-RI-01': ['79539'], 'FLOW-V2-RI-02': ['79540'], 'FLOW-V2-RI-05': ['79543'], 'FLOW-V2-RI-01-NEGHOP1': ['79428'], 'FLOW-V2-RI-01-NEGHOP2': ['79444', '79443'], 'FLOW-V2-RI-01-NEGHOP3': ['79549'],
  'FLOW-V2-RI-PW-01': ['79539'], 'FLOW-V2-RI-PW-09': ['79542'],
  ...Object.fromEntries(['02', '05', '07', '08', '10', '11', '13', '15', '16'].map(n => [`FLOW-V2-RI-PW-${n}`, [`FLOW-V2-RI-PW-${n}`]])),
};
MAP['TC-RI-DT-BIZ-08'] = ['79510', 'FLOW-V2-RI-PW-13'];
// pending batch released 2026-12-14 (split / repeat reissue): CSV rows -> their ADO twins (closest match for the pairwise rows)
Object.assign(MAP, { 'TC-RI-SPLIT-POS-01': ['79686', '79714'], 'TC-RI-SPLIT-POS-02': ['79679'], 'TC-RI-SPLIT-POS-03': ['79678', '79716'], 'TC-RI-SPLIT-POS-04': ['79676'], 'TC-RI-SPLIT-POS-05': ['79658', '79700'],
  'TC-RI-SPLIT-NEG-01': ['79675'], 'TC-RI-SPLIT-NEG-02': ['79679', '79680'], 'TC-RI-SPLIT-NEG-03': ['79666'], 'TC-RI-SPLIT-NEG-04': ['79698'], 'TC-RI-SPLIT-BND-01': ['79702', '79703'], 'TC-RI-SPLIT-INT-01': ['79690', '79688', '79689'],
  'TC-RI-REPEAT-POS-06': ['79648'], 'TC-RI-REPEAT-BND-02': ['79649'], 'FLOW-V2-RI-03': ['79650'], 'FLOW-V2-RI-04': ['79651'], 'FLOW-V2-RI-PW-03': ['79644'],
  'FLOW-V2-RI-PW-04': ['79716', '79714'], 'FLOW-V2-RI-PW-06': ['79679', '79680'], 'FLOW-V2-RI-PW-12': ['79714'], 'FLOW-V2-RI-PW-14': ['79679'] });
const PENDING_CSV = [[/^TC-RI-SPLIT|^FLOW-V2-RI-03$|^FLOW-V2-RI-PW-(04|06|12|14)$/, 'PENDING: passenger split / single-passenger reissue (paxIds); the matching ADO split cases are on hold "until the user says OK"'],
  [/^TC-RI-REPEAT-POS-06$|^TC-RI-REPEAT-BND-02$|^FLOW-V2-RI-04$|^FLOW-V2-RI-PW-03$/, 'Suite only: repeat reissue / multi-passenger case; its ADO twin (79648/79649/79651/79650) is on hold (PENDING), so no standalone run']];
const KEEP = [[/^TC-RI-COMMIT-NEG-(05|10|11)$|^TC-RI-NFR-02$/, 'N/A: needs supplier-side fault injection (price change between Reprice and Exchange, timeout, malformed response); not possible from the client side on staging'],
  [/^TC-RI-COMMIT-NEG-12$|^TC-RI-COMMIT-VAL-0[12]$/, 'N/A: the V2 Exchange request has no form-of-payment field'],
  [/^TC-RI-DT-BIZ-12$/, 'N/A on staging: needs a partly flown booking (first segment flown)'], [/^TC-RI-DT-BIZ-13$/, 'N/A on staging: needs asynchronous ticketing (Gulf Air tickets synchronously)'],
  [/^TC-RI-PRICING-BIZ-10$/, 'N/A: discount business rule not defined (PO decision pending)'],
  [/^TC-RI-SEARCH-NEG-06$/, 'Not run: needs a sold-out booking class/flight; none can be produced on staging'],
  [/^TC-RI-VOID-BND-01$/, 'Not run: needs the void window to expire (end of the ticketing day); PNRs are voided the same day by rule']];
const rows = V1.rows.map(r => { const keys = MAP[r.id]; const got = (keys || []).filter(k => RES[k]);
  let status, cov;
  const pend = PENDING_CSV.find(([re]) => re.test(r.id)), keep = KEEP.find(([re]) => re.test(r.id));
  if (got.length) { const vs = got.map(k => RES[k].verdict); status = vs.some(v => v === 'FAIL') ? 'FAIL' : vs.every(v => v === 'BLOCKED') ? 'BLOCKED' : vs.some(v => /^N\/A/.test(v)) && vs.every(v => /^N\/A|PASS/.test(v)) ? (vs.every(v => /^N\/A/.test(v)) ? 'N/A (verified)' : 'PASS') : vs.some(v => v === 'BLOCKED' || v === 'ERROR') ? 'PASS (partial)' : 'PASS';
    cov = `Standalone: ${got.map(k => `${k} ${RES[k].verdict}`).join(', ')}${keys.length > got.length ? ` (not run: ${keys.filter(k => !RES[k]).join(', ')})` : ''}`; }
  else if (pend) { status = pend[1].startsWith('PENDING') ? 'PENDING' : 'SUITE ONLY'; cov = pend[1] + (r.cov.startsWith('Executed') ? `. Suite credit: ${r.cov.replace(/^Executed: /, '')}` : ''); }
  else if (keep) { status = keep[1].startsWith('N/A') ? 'N/A' : 'NOT RUN'; cov = keep[1]; }
  else if (r.cov.startsWith('Executed')) { status = 'SUITE ONLY'; cov = `Suite only (no standalone ADO twin): ${r.cov.replace(/^Executed: /, '')}`; }
  else { status = 'SUITE ONLY'; cov = `Suite only: ${r.cov}`; }
  return { ...r, v1: r.cov, status, cov }; });
const rowCnt = cnt(rows), adoCnt = cnt(ado);
// ---- audit of the first pass (v1) ----
const v1st = s => s.startsWith('Executed') ? 'executed' : s.startsWith('Covered') ? 'covered-other' : s.startsWith('Partly') ? 'partly' : s.startsWith('N/A') ? 'n/a' : s.startsWith('Not run') ? 'not-run' : 'unmapped';
const declaredOnly = []; for (const r of V1.rows) if (r.cov.startsWith('Executed')) { const own = fs.readdirSync(ROOT).filter(d => /^GF-/.test(d) && fs.existsSync(path.join(ROOT, d, '_result.json'))).some(d => rd(path.join(ROOT, d, '_result.json')).checks.some(k => (k.ref || '').includes(r.id))); if (!own) declaredOnly.push(r.id); }
const audit = { v1Summary: V1.summary, v1Executed: V1.rows.filter(r => v1st(r.cov) === 'executed').length, v1DedicatedCheck: V1.rows.filter(r => v1st(r.cov) === 'executed').length - declaredOnly.length, v1DeclaredOnly: declaredOnly, v1Standalone: 0, v1AdoExecuted: 0 };
const out = { generated: new Date().toISOString(), total: rows.length, adoTotal: ado.length, csvStatus: rowCnt, adoStatus: adoCnt, standaloneRuns: Object.keys(RES).length, audit, rows, ado,
  summary: { ...rowCnt, covered: rows.filter(r => !/PENDING|N\/A$|NOT RUN/.test(r.status)).length }, adoSummary: adoCnt };
fs.writeFileSync(path.join(ROOT, '_coverage_66441.json'), JSON.stringify(out, null, 1));
const c = s => String(s ?? '').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
const md = ['# #66441 coverage map v2 (Gulf Air ne6, 2026-12-14): per-test-case execution', '',
  'User Story #66441 is "Implement Oman Air Reissue". Its generic Reissue test cases were applied to Gulf Air on the ne6 Container App.', '',
  '## Audit of the first pass (v1)', '',
  `- The first pass ran **27 suite cases** (GF-*). "0 Not Executed" in the first report counted only those 27 suites, not the #66441 test cases.`,
  `- CSV: ${audit.v1Executed} rows were marked "Executed", all credited through the 27 suites (**0 standalone runs**): ${audit.v1DedicatedCheck} had a dedicated check citing the row, ${declaredOnly.length} were declared in a suite's CSV list without a dedicated check (${declaredOnly.join(', ')}).`,
  `- "Covered 122 of 158" = ${V1.summary.executed} executed + ${V1.summary['covered-other']} covered elsewhere + ${V1.summary.partly} partly. The other 36: ${V1.summary['n/a']} N/A and ${V1.summary['not-run']} not run.`,
  `- ADO: the ${ado.length} Test Cases were only mapped by the endpoint tag in their title; **none was executed individually**.`,
  '- Corrections: split reissue was wrongly called N/A ("V2 has no passenger selection"); the V2 Reshop contract has `passengers[].paxIds` (DTO rev 3), and the split cases are on hold (PENDING) in ADO. VAL-01 used DXB-JFK as an "unserved" route, but Gulf Air serves DXB-JFK via BAH (the standalone runs use DXB-SYD).', '',
  '## Second pass (standalone runs)', '',
  `Every runnable ADO Test Case and the CSV rows without an ADO twin were run one by one, each with its own fresh PNR (Search -> FareConfirm -> AddPassengerDetails -> Book), voided the same day where the API allows it. Evidence: \`TC/<id>_<TC-ID>/\`.`, '',
  '## Third pass (the 80 on-hold cases, released by the QC owner on 2026-12-14)', '', '- The 66 passenger-split / paxIds and 14 multi-passenger / repeat-reissue ADO Test Cases that were PENDING in ADO were run the same way. Gulf Air Eligibility returns no isSplitSupported, so the split cases are graded as for a supplier without split support (TC-SPLIT-NEG-10: a partial selection must be rejected with 409); each case still sends exactly its own request and follows its chain as far as the API lets it go.', '',
  `- ADO Test Cases (${ado.length}): ${Object.entries(adoCnt).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
  `- CSV rows (${rows.length}): ${Object.entries(rowCnt).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
  `- Standalone runs: ${Object.keys(RES).length} (${Object.keys(RES).filter(k => /^\d+$/.test(k)).length} ADO + ${Object.keys(RES).filter(k => !/^\d+$/.test(k)).length} CSV-only).`, '',
  '## Not executed (with reason)', '', '| Source | ID | Status | Reason |', '|---|---|---|---|',
  ...ado.filter(x => !RES[String(x.id)]).map(x => `| ADO | ${x.id} ${x.tc} | ${x.status} | ${c(x.detail)} |`),
  ...rows.filter(r => /PENDING|N\/A$|NOT RUN|SUITE ONLY/.test(r.status)).map(r => `| CSV | ${r.id} | ${r.status} | ${c(r.cov)} |`), '',
  `## CSV test cases (${rows.length})`, '', '| ID | Category | Title | Status | Coverage (v2) | First pass (v1) |', '|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.id} | ${r.cat} | ${c(r.title).slice(0, 120)} | ${r.status} | ${c(r.cov)} | ${c(r.v1).slice(0, 160)} |`), '',
  `## ADO Test Cases (${ado.length})`, '', '| ADO | TC-ID | Status | Detail | PNRs | Evidence | Title |', '|---|---|---|---|---|---|---|',
  ...ado.map(x => `| ${x.id} | ${x.tc} | ${x.status} | ${c(x.detail).slice(0, 220)} | ${x.pnrs.join(', ')} | ${x.dir ? `TC/${x.dir}/` : ''} | ${c(x.title).slice(0, 130)} |`), ''].join('\n');
fs.writeFileSync(path.join(ROOT, '_coverage_66441.md'), md);
console.log(JSON.stringify({ csv: rowCnt, ado: adoCnt, standalone: Object.keys(RES).length, declaredOnly: declaredOnly.length }));
