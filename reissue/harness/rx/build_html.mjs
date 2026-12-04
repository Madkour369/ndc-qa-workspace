// Build reissue/reports/riyadhair_ne7_bugs_report.html: standalone, interactive Bug & Execution Report.
// Inputs (all already masked): reports/riyadhair_ne7_results.csv, reports/riyadhair_ne7_bug_items.json,
// riyadhair_ne7_pnr_log.md, TestCases/RiyadhAir_Edge/RX-EDGE_cases.md. Template: rx/rx_report_template.html.
// Also records the Notion RXQC ids (read back from QC Bugs on 2026-12-02) into the items file.
// The output is leak-scanned against the real secrets (values are never printed); it is not written if a check fails.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { L, st, WS } from './cfg.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REP = path.join(WS, 'reports');
const ITEMS = path.join(REP, 'riyadhair_ne7_bug_items.json');
const OUT = path.join(REP, 'riyadhair_ne7_bugs_report.html');
const AUTHOR = 'moustafa madkour';

// ---- Notion RXQC ids: Bug ID per page, as returned by the QC Bugs query (rows mode) ----
const pages = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne7_notion_pages.json'), 'utf8'));
const RXQC_BY_PAGE = {
  '42a02e1b871881c39fc9fc895678f5ca': 2, '42a02e1b871881e5ac79cf5fb117dcde': 3, '42a02e1b871881dc9172dfb990c5f415': 4,
  '42a02e1b871881fd8841c193fd9c6705': 5, '42a02e1b871881cd9272e0520e92e0b2': 6, '42a02e1b8718810abbd2d149b1e880a3': 7,
  '42a02e1b8718815c9c5fc9e14b015143': 8, '42a02e1b871881f8a6facf1b6c231c62': 9, '42a02e1b871881db995bf27501a41bb7': 10,
  '42a02e1b871881e19c96c1c61d4212c9': 11, '42a02e1b87188159a7d2e25afc606a6b': 12, '42a02e1b871881fb8ce5eb41d8203207': 13,
  '42a02e1b8718813c8434d554152a3093': 14, '42a02e1b8718813da07dc8bdad1ded1f': 15, '42a02e1b871881a2b7edd8e154daee78': 16,
  '42a02e1b871881caaa75e0c7a670f996': 17, '42a02e1b87188196b442f058ee504b51': 18, '42a02e1b87188144902ee9ec8d2b3367': 19,
  '42a02e1b8718812ba963e43a03c21595': 20, '42a02e1b871881838438f7689d5c8ae2': 21, '42a02e1b8718811aafc4d2e6812092f5': 22,
  '42a02e1b87188134b9d1c6399e34c8b9': 23,
  // TC-LIFE suite (created 2026-12-02)
  '42a02e1b87188175a2f4d86ac3d7c7ae': 24, '42a02e1b871881b0a53dc7b1c599aa27': 25, '42a02e1b871881318addf234650a4059': 26,
  '42a02e1b87188196b740cf6750f7b1c6': 27,
};
const doc = JSON.parse(fs.readFileSync(ITEMS, 'utf8'));
for (const it of doc.items) {
  const pid = String(pages[it.caseId] || '').replace(/-/g, '');
  const n = RXQC_BY_PAGE[pid];
  if (!n && !it.rxqc) throw new Error(`no Notion page / RXQC id for ${it.caseId}`);
  if (n) it.rxqc = `RXQC-${n}`;
  it.notionUrl = `https://app.notion.com/p/${pid}`; it.bodyAppended = true;
}
fs.writeFileSync(ITEMS, JSON.stringify(doc, null, 1));

// ---- results (CSV, already masked) ----
function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (ch === '"') q = false; else f += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (ch !== '\r') f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const csv = parseCsv(fs.readFileSync(path.join(REP, 'riyadhair_ne7_results.csv'), 'utf8'));
const hdr = csv.shift();
const edgeDoc = fs.readFileSync(path.join(WS, 'TestCases', 'RiyadhAir_Edge', 'RX-EDGE_cases.md'), 'utf8');
const edgeTitle = {};
for (const line of edgeDoc.split('\n')) { const c = line.split(' | '); const id = c[0].replace(/^\|\s*/, '').trim(); if (/^RX-EDGE-/.test(id) && c.length >= 4) edgeTitle[id] = c[2].trim(); }
const AREA = { 'TC-ELIG': 'Eligibility', 'TC-RESHOP': 'Reshop', 'TC-REPRICE': 'Reprice', 'TC-EXCHANGE': 'Exchange', 'TC-REISSUE': 'Reissue (business)', 'TC-RETRIEVE': 'Retrieve', 'FLOW-V2': 'End-to-end flow', 'TC-CAPCHECK': 'Capability check', 'EXTRA-2XCHG': 'Extra check', 'RX-EDGE': 'RX-EDGE (route matrix)', 'TC-LIFE': 'Lifecycle / seat / ancillary' };
const cases = csv.filter(r => r.length >= 5 && r[0]).map(r => {
  const o = Object.fromEntries(hdr.map((h, i) => [h, r[i]]));
  const pre = o.id.split('-').slice(0, 2).join('-');
  return { id: o.id, set: o.id.startsWith('RX-EDGE') ? 'RX-EDGE' : o.id.startsWith('TC-LIFE') ? 'TC-LIFE' : 'Suite', area: AREA[pre] || pre, title: o.title || edgeTitle[o.id] || '', status: o.result, cls: o.class, note: o.note };
}).sort((a, b) => a.id.localeCompare(b.id));

// ---- PNR log ----
const pnrs = [];
for (const line of fs.readFileSync(path.join(WS, 'riyadhair_ne7_pnr_log.md'), 'utf8').split('\n')) {
  const c = line.split('|').map(s => s.trim()); if (c.length < 13 || !/^[A-Z0-9]{6}$/.test(c[2] || '')) continue;
  pnrs.push({ key: c[1], pnr: c[2], routeType: c[4], itinerary: c[5], pax: c[6], purpose: c[8], tickets: c[9], voidStatus: c[11].replace(/\*\*/g, ''), voided: /Voided/.test(c[11]), voidCid: c[12] });
}

// ---- route matrix ----
const matrix = [
  { route: 'One-way direct', booking: 'A, C, E, G, P, Q, HOLD2 (RUH-JED)', change: 'Date change (core chain, 5 consecutive reissues, mixed pax)', cases: ['FLOW-V2-RI-01', 'TC-REISSUE-BIZ-01', 'TC-EXCHANGE-BND-02', 'EXTRA-2XCHG'], finding: 'Core chain passes. The 6th Reshop after 5 exchanges still returns offers (RXQC-5, inferred).' },
  { route: 'One-way direct', booking: 'H (RUH-JED, Business)', change: 'Same-day time shift / earlier date / past date / today / D+360', cases: ['RX-EDGE-DT-01', 'RX-EDGE-DT-02', 'RX-EDGE-DT-03', 'RX-EDGE-DT-04', 'RX-EDGE-DT-05'], finding: 'All date edges behave as expected.' },
  { route: 'One-way direct', booking: 'B (RUH-DXB), D (RUH-JED)', change: 'Destination change; second reissue with destination change', cases: ['RX-EDGE-2ND-01'], finding: 'Destination changes and a second reissue pass.' },
  { route: 'Round trip direct', booking: 'RT KDEKH4 (RUH-CAI / CAI-RUH)', change: 'Outbound only', cases: ['RX-EDGE-RT-01'], finding: 'Rejected 409 "more than one journey ... cannot be changed yet" (RXQC-11).' },
  { route: 'Round trip direct', booking: 'RT KDEKH4', change: 'Inbound only', cases: ['RX-EDGE-RT-02'], finding: 'Rejected 409, same message (RXQC-12).' },
  { route: 'Round trip direct', booking: 'RT KDEKH4', change: 'Both journeys in one Reshop', cases: ['RX-EDGE-RT-03'], finding: '409 "Send one journey" as documented.' },
  { route: 'Round trip direct', booking: 'RT KDEKH4', change: 'Outbound moved after inbound (ordering rule)', cases: ['RX-EDGE-RT-04'], finding: 'Not reachable while every RT Reshop is rejected (RXQC-23).' },
  { route: 'Multi-city', booking: 'MC FTMENN (RUH-JED + JED-CAI via RUH)', change: 'Leg 1 only', cases: ['RX-EDGE-MC-03'], finding: 'Rejected 409 "more than one journey" (RXQC-16).' },
  { route: 'Multi-city', booking: 'MC FTMENN', change: 'Leg 2 only', cases: ['RX-EDGE-MC-01'], finding: 'Rejected 409 "more than one journey" (RXQC-15).' },
  { route: 'Multi-city', booking: 'MC FTMENN', change: 'Both legs', cases: ['RX-EDGE-MC-02'], finding: '409 "Send one journey" as documented.' },
  { route: 'One-way connecting', booking: 'CONN PBA5Z6 (JED-CAI via RUH)', change: 'Date change (both segments move); connecting to direct', cases: ['RX-EDGE-CONN-01', 'RX-EDGE-CONN-02'], finding: 'Both pass.' },
  { route: 'Direct to connecting', booking: 'X 526DT4 (JED-RUH)', change: 'Direct to connecting; then a single segment of the connection', cases: ['RX-EDGE-CONN-03', 'RX-EDGE-CONN-04'], finding: 'Direct to connecting passes. Reshop accepts a single segment of a connection (RXQC-13).' },
  { route: 'Fare difference sign', booking: 'G (9 pax), F (2 ADT)', change: 'Positive / zero / negative (Business to Economy) difference', cases: ['RX-EDGE-FARE-01', 'RX-EDGE-FARE-02', 'RX-EDGE-FARE-03'], finding: 'Downgrade: Exchange charges 1160 SAR against a 920 SAR quote (RXQC-14).' },
  { route: 'Mixed passengers', booking: 'P, Q, C (ADT/CHD/INF)', change: 'Passenger set differs from the booking', cases: ['RX-EDGE-PAX-01', 'RX-EDGE-PAX-02', 'RX-EDGE-PAX-03'], finding: 'Mismatches are rejected with 409.' },
  { route: 'Identity', booking: 'P + Q', change: 'pnr of one booking with the bookingToken of another', cases: ['RX-EDGE-ID-01', 'RX-EDGE-ID-02'], finding: 'Rejected 400.' },
  { route: 'Sequencing', booking: 'A, S2 ZNKM2K', change: 'Consumed Reshop, stale Reprice after an Exchange, Exchange replay', cases: ['RX-EDGE-SEQ-01', 'RX-EDGE-SEQ-02', 'RX-EDGE-SEQ-03'], finding: 'All stale or replayed ids are rejected with 409.' },
  { route: 'Lifecycle: held / cancelled / voided', booking: 'XQP18X (held), QCGQSG (cancelled hold), UDLF1Q (voided)', change: 'Reissue on an unissued, cancelled or voided order', cases: ['TC-LIFE-01', 'TC-LIFE-02'], finding: 'Eligibility isChangeable=false; Reshop/Reprice/Exchange rejected 409. Pass.' },
  { route: 'Seat bought before Book', booking: 'LIFE-03 6MD2HL (RUH-JED, seat 14A)', change: 'Date change with a paid seat', cases: ['TC-LIFE-03'], finding: 'Seat loses its seat number; kept only as "Seat" ancillary I053, EMD 0% refund (RXQC-24, inferred). No double charge.' },
  { route: 'Ancillaries bought before Book', booking: 'LIFE-04 NTH33P (meal + baggage)', change: 'Date change with paid meal and baggage', cases: ['TC-LIFE-04'], finding: 'Meal and baggage carried to the new flight, EMDs Booked; Exchange = Reprice 114.88 SAR. Pass.' },
  { route: 'Seat + ancillaries before Book', booking: 'LIFE-05 V5X9YS (seat 14A + meal + baggage)', change: 'Date change with every extra', cases: ['TC-LIFE-05', 'TC-REISSUE-BIZ-10', 'TC-REISSUE-BIZ-11'], finding: 'Meal/baggage carried, seat becomes seat-less (RXQC-25, RXQC-17). Amounts reconcile (RXQC-18 resolved: PASS).' },
  { route: 'Post-reissue SeatMap / ancillaries', booking: 'LIFE-06 I84I63', change: 'SeatAfterHold and GetAncillary on the reissued order', cases: ['TC-LIFE-06'], finding: 'SeatAfterHold 409 OperationNotSupported; GetAncillary 400 (needs a shopping responseId) (RXQC-26, blocked).' },
  { route: 'Seat added after the order', booking: 'LIFE-07 MEHLRB (hold -> ticket)', change: 'Post-booking seat, reissue, post-reissue SeatMap', cases: ['TC-LIFE-07'], finding: 'SeatAfterHold 409 on the hold and after the reissue; ticketed without a seat (RXQC-27, blocked).' },
].map(m => ({ ...m, cases: m.cases.filter(id => cases.some(c => c.id === id)) }));

// ---- KPIs ----
const cnt = (arr, f) => arr.filter(f).length;
const kpi = {
  executed: cases.length, suite: cnt(cases, c => c.set === 'Suite'), edge: cnt(cases, c => c.set === 'RX-EDGE'), life: cnt(cases, c => c.set === 'TC-LIFE'), pending: 2,
  pass: cnt(cases, c => c.status === 'PASS'), spec: cnt(doc.items, i => i.cls === 'SPEC'), inferred: cnt(doc.items, i => i.cls === 'INFERRED'), blocked: cnt(doc.items, i => i.cls === 'BLOCKED'), resolved: cnt(doc.items, i => i.cls === 'RESOLVED'),
  pnrs: pnrs.length, voided: cnt(pnrs, p => p.voided),
};
// ---- Retest 2026-12-04 (masked: reports/riyadhair_ne7_retest_2026-12-04*.json, evidence/.../retest-2026-12-04/) ----
const RT_DIR = path.join(WS, 'evidence', 'riyadhair-ne7', 'retest-2026-12-04');
const retestDoc = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne7_retest_2026-12-04.json'), 'utf8'));
const retestNotion = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne7_retest_2026-12-04_notion.json'), 'utf8'));
const rtCalls = {};
for (const line of fs.readFileSync(path.join(RT_DIR, 'calls.masked.jsonl'), 'utf8').split('\n')) if (line.trim()) { const c = JSON.parse(line); rtCalls[c.correlationId] ||= c; }
const clip = (o) => { const s = JSON.stringify(o ?? null); return s.length > 6000 ? s.slice(0, 6000) + ` ... [${s.length - 6000} chars omitted; full masked body in calls.masked.jsonl]` : s; };
// New Notion rows created on 2026-12-04 (Bug IDs read back from QC Bugs, rows mode).
const NEW_ROWS = { 'NEW-ENV': ['RXQC-28', '42c02e1b871881f8ad7ac9ba27b88033'], 'NEW-RBD': ['RXQC-29', '42c02e1b87188188abd4f961984afd7f'], 'NEW-REFUND': ['RXQC-30', '42c02e1b871881c48a63d0b11cd03462'], 'NEW-RULES': ['RXQC-31', '42c02e1b87188150bfc6daf221a8665f'] };
const newItems = retestNotion.newRows.map(r => {
  const p = r.properties, [rxqc, pid] = NEW_ROWS[r.key];
  const cids = [...new Set(r.body.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) || [])].filter(c => rtCalls[c]).slice(0, 4);
  return {
    caseId: r.key, cls: p.Status === 'New' ? 'SPEC' : 'INFERRED', result: 'FAIL', title: p.Title, severity: p.Severity, type: p.Type, step: p.Step, pnr: p.PNR,
    route: 'Retest 2026-12-04 (ne7, RiyadhAir KSA)', expected: p.Expected, steps: p['Steps to reproduce'], actual: p.Actual, note: '',
    calls: cids.map(c => { const k = rtCalls[c]; return { endpoint: `${k.method} ${k.route}`, status: k.status, cid: c, errorCode: k.res?.ErrorCode || '', context: k.res?.Context ? JSON.stringify(k.res.Context) : '', req: clip(k.req), res: clip(k.res), files: ['reissue/evidence/riyadhair-ne7/retest-2026-12-04/calls.masked.jsonl'] }; }),
    evidenceDir: 'reissue/evidence/riyadhair-ne7/retest-2026-12-04/', rxqc, notionUrl: `https://app.notion.com/p/${pid}`, notionStatus: p.Status, bodyAppended: true,
  };
});
const titleOf = Object.fromEntries(doc.items.map(i => [i.rxqc, i.title]));
const retest = {
  date: retestDoc.date,
  intro: 'Retest of RXQC-2..27 on ne7 (RiyadhAir, KSA) on 2026-12-04. Every Reissue call (Eligibility, Reshop, Reprice) returned 409 OperationNotSupported "RiyadhAir does not exists" for every credentialsSelector (RXQC-28, Critical), so the reissue fixes could not be verified: those rows are BLOCKED, not failed. Booking-side calls (Search, FareConfirm, Book, Retrieve, Void) worked. No Notion status was changed; each page has a [Retest 2026-12-04] section for the QC owner.',
  rows: retestDoc.rows.map(r => ({ ...r, title: titleOf[r.id] || '' }))
    .concat((retestDoc.extra || []).map(x => ({ id: x.id, title: 'Search-only observation (no PNR)', notionStatus: 'not logged', dev: '', result: x.result, note: x.note, http: x.http || [], cids: x.cids || [] }))),
};
const audit = {
  intro: 'Price and flag reconciliation for every booking and shopping flow of the 2026-12-04 run. Each step checks total = base + tax, the sum of taxes = tax, per-pax rows x count = total, and that segment / price class / baggage refs resolve. Cross checks compare price and flags between steps. Reissue steps (Reshop, Reprice, Exchange) are missing because of RXQC-28.',
  flows: Object.entries(retestDoc.audit).map(([flow, f]) => ({ flow, steps: f.steps, cross: f.cross, issueCount: f.steps.reduce((n, s) => n + (s.priceIssues || []).length + ((s.flags && s.flags.issues) || []).length, 0) + f.cross.reduce((n, c) => n + c.issues.length, 0) })),
};
doc.items.push(...newItems);
const bugs = [...doc.items].sort((a, b) => Number(a.rxqc.slice(5)) - Number(b.rxqc.slice(5)));
const data = {
  meta: { host: L.BASE, supplier: L.SUPPLIER, selector: L.SELECTOR, runDate: doc.run?.date || L.TODAY.toISOString().slice(0, 10), author: AUTHOR, generated: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    note: 'Scope: active Reissue cases + AC-03 (AC-04 and AC-10 pending, not run), EXTRA-2XCHG, plus 28 RX-EDGE route-matrix cases and the supplier-agnostic TC-LIFE suite (7 cases, TestCases/Integration/Lifecycle_Seat_Ancillary_Reissue.md). Notion QC Bugs rows RXQC-2 to RXQC-27 (Environment ne9, [Env: ne7] prefix); RXQC-18 is resolved (PASS) and can be closed by the QC owner. Retest 2026-12-04: reissue retests blocked by RXQC-28 (ne7 Reissue 409 "RiyadhAir does not exists"); new rows RXQC-28 (New) and RXQC-29..31 (Need info); 3 new PNRs, all voided. Nothing pushed to Azure DevOps.' },
  kpi, bugs, cases, matrix, pnrs, retest, audit,
};

// ---- render (JSON is masked again and '<' escaped so it cannot close the script element) ----
const json = L.maskText(JSON.stringify(data)).replace(/</g, '\\u003c');
JSON.parse(json); // must still be valid JSON after masking
const tpl = fs.readFileSync(path.join(HERE, 'rx_report_template.html'), 'utf8');
const html = tpl.replace('/*__DATA__*/', () => json);

// ---- leak scan ----
const secrets = [];
const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(['api key', fs.readFileSync(kf, 'utf8').trim()]);
const st2Path = path.join(os.homedir(), '.ndc', 'rx_ne7_state_20261204.json'); // 2026-12-04 retest state (separate file)
const allBookings = [...Object.values(st.bookings), ...(fs.existsSync(st2Path) ? Object.values(JSON.parse(fs.readFileSync(st2Path, 'utf8')).bookings || {}) : [])];
for (const b of allBookings) {
  if (b.bookingToken) secrets.push(['bookingToken', b.bookingToken]);
  if (b.surName) secrets.push(['surname', b.surName]);
  for (const t of b.tickets || []) if (t.n) secrets.push(['ticket', t.n]);
}
// Given names come from the fixed list in lib.mjs buildPax(); match them as whole words.
const GIVEN = ['Ahmed', 'Omar', 'Khaled', 'Youssef', 'Hassan', 'Tarek', 'Karim', 'Samir', 'Nabil', 'Adam', 'Ali', 'Hamza', 'Ziad', 'Malek', 'Yassin', 'Fares', 'Selim', 'Rami', 'Taha', 'Eyad', 'Nour', 'Badr', 'Jad', 'Amr', 'Fadi', 'Sami', 'Wael', 'Automation'];
const givenHits = GIVEN.filter(n => new RegExp(`\\b${n}\\b`).test(html));
const leaks = [...new Set(secrets.filter(([, v]) => v && v.length >= 5 && html.includes(v)).map(([k]) => k))];
if (givenHits.length) leaks.push('passenger name');
const ticketLike = (html.match(/\b\d{3}-?\d{10}\b/g) || []).length;
const keyHeader = /x-api-key"?\s*[:=]\s*"?(?!<masked>|\*)[A-Za-z0-9]{8,}/i.test(html);
if (leaks.length || ticketLike || keyHeader) { console.log('LEAK CHECK FAILED', leaks, 'ticket-like', ticketLike, 'api-key header', keyHeader); process.exit(2); }
fs.writeFileSync(OUT, html);
console.log('wrote', path.relative(path.dirname(WS), OUT), (html.length / 1024).toFixed(0) + ' KB', JSON.stringify(kpi), 'bugs', bugs.length, 'matrix rows', matrix.length, 'leak check OK (', secrets.length, 'secrets )');
