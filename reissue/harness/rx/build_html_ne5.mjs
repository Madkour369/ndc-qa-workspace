// Build reissue/reports/riyadhair_ne5_bugs_report.html (author moustafa madkour) from the masked ne5 retest outputs:
// reports/riyadhair_ne5_retest_2026-12-04.json, reports/riyadhair_ne5_new_bugs.json (RXQC-32+, optional), riyadhair_ne5_pnr_log.md,
// evidence/riyadhair-ne5/calls.masked.jsonl. Template: rx/rx_report_template.html. Leak-scanned against the real secrets of every
// state file and the API key; the file is not written if a check fails.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { L, st, WS } from './cfg.mjs';
if (L.ENV_TAG !== 'ne5') throw new Error(`run with NDC_BASE on ne5 (got ${L.ENV_TAG})`);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REP = path.join(WS, 'reports');
const OUT = path.join(REP, 'riyadhair_ne5_bugs_report.html');
const AUTHOR = 'moustafa madkour';
const RT = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne5_retest_2026-12-04.json'), 'utf8'));
// Notion Status after the QC owner's triage on 2026-12-05 (overrides the pre-retest status in the grade JSON).
const STATUS_20261205 = { 'RXQC-2':'Closed','RXQC-4':'Closed','RXQC-5':'Closed','RXQC-6':'Closed','RXQC-8':'Closed','RXQC-11':'Closed','RXQC-12':'Closed','RXQC-13':'Closed','RXQC-14':'Closed','RXQC-15':'Closed','RXQC-16':'Closed','RXQC-18':'Closed','RXQC-19':'Closed','RXQC-23':'Closed',
  'RXQC-3':'Closed (outside reissue scope)','RXQC-9':'Closed (outside reissue scope)','RXQC-10':'Closed (outside reissue scope)','RXQC-26':'Closed (outside reissue scope)','RXQC-27':'Closed (outside reissue scope)',
  'RXQC-17':'Blocked (pending PO decision)','RXQC-24':'Blocked (pending PO decision)','RXQC-25':'Blocked (pending PO decision)','RXQC-7':'Blocked (supplier pricing per dev; PO decision)','RXQC-20':'Blocked','RXQC-21':'Closed (outside current RiyadhAir-only scope)','RXQC-22':'Closed (outside current RiyadhAir-only scope)' };
for (const r of RT.rows) if (STATUS_20261205[r.id]) r.notionStatus = STATUS_20261205[r.id];
// Azure DevOps Bugs created 2026-12-06 under User Story #69742 (assigned to the RX reissue developer). Fixed ones are Resolved:
// Close is refused by the process rule "Completed Work is required" (TF401320), which QC does not fill in.
const ADO_20261206 = { 'RXQC-2':[79720,'Resolved'],'RXQC-6':[79721,'Resolved'],'RXQC-11':[79722,'Resolved'],'RXQC-12':[79723,'Resolved'],'RXQC-14':[79724,'Resolved'],'RXQC-15':[79725,'Resolved'],'RXQC-16':[79726,'Resolved'],'RXQC-23':[79727,'Resolved'],
  'RXQC-24':[79729,'Active'],'RXQC-25':[79730,'Active'],'RXQC-32':[79731,'Active'],'RXQC-33':[79732,'Active'] };
const adoOf = (id) => ADO_20261206[id] ? { azureId: ADO_20261206[id][0], azureState: ADO_20261206[id][1], azureUrl: 'https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/' + ADO_20261206[id][0] } : {};
for (const r of RT.rows) Object.assign(r, adoOf(r.id));
const NB = path.join(REP, 'riyadhair_ne5_new_bugs.json');
const newBugs = fs.existsSync(NB) ? JSON.parse(fs.readFileSync(NB, 'utf8')).items : [];
const calls = {}; for (const line of fs.readFileSync(path.join(WS, 'evidence', 'riyadhair-ne5', 'calls.masked.jsonl'), 'utf8').split('\n')) if (line.trim()) { const c = JSON.parse(line); calls[c.correlationId] ||= c; }
const clip = (o) => { const s = JSON.stringify(o ?? null); return s.length > 6000 ? s.slice(0, 6000) + ` ... [${s.length - 6000} chars omitted; full masked body in calls.masked.jsonl]` : s; };

// ---- status mapping for the template (PASS / FAIL / BLOCKED) ----
const statusOf = (r) => /^(FIXED|WORKS AS DESIGNED|UNBLOCKED: PASS|STILL PASS|NOT REPRODUCED|PASS|ACCEPTED|OBSERVED|AVAILABLE|REJECTED)/.test(r) ? 'PASS'
  : /^(BLOCKED|STILL BLOCKED|NOT RETESTED|NOT RUN|NO 2-STOP)/.test(r) ? 'BLOCKED' : 'FAIL';
const clsOf = (r) => /^UNCHANGED/.test(r) ? 'OUT OF SCOPE' : /^CONFIRMED/.test(r) ? 'INFERRED' : /^PARTLY/.test(r) ? 'INFERRED' : /with issues/.test(r) ? 'INFERRED' : '';
const AREA = (id) => /^RXQC-(2|4|5|19)$/.test(id) ? 'Eligibility / repeated reissue' : /^RXQC-(6|7|8|14)$/.test(id) ? 'Reshop / pricing' : /^RXQC-(3|9|10)$/.test(id) ? 'Void (booking service)'
  : /^RXQC-(11|12|23)$|^RT-/.test(id) ? 'Round trip' : /^RXQC-(15|16)$|^MC-/.test(id) ? 'Multi-city' : /^RXQC-13$|^CONN/.test(id) ? 'Connecting' : /^RXQC-(17|18|24|25|26|27)$/.test(id) ? 'Seat / ancillary'
  : /^PAX|^SHOP|^STOPS/.test(id) ? 'Passenger mix / shopping' : /^GATE/.test(id) ? 'Gate check' : 'Other';
const titleOf = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne7_bug_items.json'), 'utf8')).items.map(i => [i.rxqc, i.title]));
const EXTRA_TITLE = { GATE: 'Gate attempt 1 (Eligibility 409, stopped)', 'GATE-G2': 'Gate attempt 2: 1 ADT one-way full reissue chain', 'RT-BOTH': 'Round trip: both legs changed', 'MC-BOTH': 'Multi-city: two legs in one Reshop', 'CONN-FULL': '1-stop connecting, mixed pax: full-itinerary date change', 'PAX-4ADT': '4 ADT reissue', 'PAX-9MIX': '5 ADT + 2 CHD + 2 INF reissue', 'PAX-MAX': 'Passenger-count limits (Search only)', 'STOPS-2': '2-stop availability (Search only)' };
const cases = [...RT.rows.map(r => ({ id: r.id, set: 'Retest', area: AREA(r.id), title: titleOf[r.id] || '', status: statusOf(r.result), cls: clsOf(r.result), note: `${r.result}. ${r.note}` })),
  ...RT.extra.map(x => ({ id: x.id, set: /^SHOP|^PAX-MAX|^STOPS/.test(x.id) ? 'Search-only' : 'Matrix', area: AREA(x.id), title: EXTRA_TITLE[x.id] || x.id, status: statusOf(x.result), cls: clsOf(x.result), note: `${x.result}. ${L.maskText(x.note || '')}` }))]
  .filter(c => !(c.id === 'GATE')) // attempt 1 is described in the PNR log and RXQC-28; attempt 2 is the gate result
  .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
const byId = Object.fromEntries(cases.map(c => [c.id, c]));
const f = (id) => byId[id] ? `${id}: ${byId[id].note.slice(0, 220)}` : `${id}: not run`;
const matrix = [
  { route: 'One-way direct', booking: 'Fresh 1 ADT RUH-JED per case', change: 'Date change; zero difference; repeated reissue', cases: ['GATE-G2', 'RXQC-19', 'RXQC-5'], finding: f('RXQC-5') },
  { route: 'Business to Economy', booking: 'Fresh 1 ADT Business RUH-JED', change: 'Downgrade (negative fare difference)', cases: ['RXQC-14'], finding: f('RXQC-14') },
  { route: 'Round trip', booking: 'Fresh 1 ADT RUH-CAI / CAI-RUH per case', change: 'Outbound only', cases: ['RXQC-11'], finding: f('RXQC-11') },
  { route: 'Round trip', booking: 'Fresh 1 ADT RUH-CAI / CAI-RUH', change: 'Inbound only', cases: ['RXQC-12'], finding: f('RXQC-12') },
  { route: 'Round trip', booking: 'Fresh 1 ADT RUH-CAI / CAI-RUH', change: 'Both legs', cases: ['RT-BOTH'], finding: f('RT-BOTH') },
  { route: 'Round trip', booking: 'Fresh 1 ADT RUH-CAI / CAI-RUH', change: 'Outbound moved after inbound (date order)', cases: ['RXQC-23'], finding: f('RXQC-23') },
  { route: 'Multi-city', booking: 'Fresh 1 ADT multi-city per case', change: 'Leg 2 only', cases: ['RXQC-15'], finding: f('RXQC-15') },
  { route: 'Multi-city', booking: 'Fresh 1 ADT multi-city', change: 'Leg 1 only', cases: ['RXQC-16'], finding: f('RXQC-16') },
  { route: 'Multi-city', booking: 'Fresh 1 ADT multi-city', change: 'Two legs in one Reshop', cases: ['MC-BOTH'], finding: f('MC-BOTH') },
  { route: '1-stop connecting, mixed pax', booking: 'Fresh 2 ADT + CHD + INF JED-RUH-DXB per case', change: 'Full itinerary date change', cases: ['CONN-FULL'], finding: f('CONN-FULL') },
  { route: '1-stop connecting, mixed pax', booking: 'Fresh 2 ADT + CHD + INF', change: 'Single segment (route change)', cases: ['RXQC-13'], finding: f('RXQC-13') },
  { route: 'Large passenger groups', booking: 'Fresh 4 ADT; fresh 5 ADT + 2 CHD + 2 INF', change: 'Date change', cases: ['PAX-4ADT', 'PAX-9MIX'], finding: `${f('PAX-4ADT')} | ${f('PAX-9MIX')}` },
  { route: 'Seat / ancillaries', booking: 'Fresh TC-LIFE-03 / TC-LIFE-05 booking per bug', change: 'Date change with paid seat / meal / baggage', cases: ['RXQC-24', 'RXQC-25', 'RXQC-17', 'RXQC-18'], finding: f('RXQC-25') },
].map(m => ({ ...m, cases: m.cases.filter(id => byId[id]) }));

// ---- PNR log ----
const pnrs = [];
for (const line of fs.readFileSync(path.join(WS, 'riyadhair_ne5_pnr_log.md'), 'utf8').split('\n')) {
  const c = line.split('|').map(s => s.trim()); if (c.length < 13 || !/^[A-Z0-9]{6}$/.test(c[2] || '')) continue;
  pnrs.push({ key: c[1], pnr: c[2], routeType: c[4], itinerary: c[5], pax: c[6], purpose: c[8], tickets: c[9], voidStatus: c[11].replace(/\*\*/g, ''), voided: /Voided/.test(c[11]), voidCid: c[12] });
}
// ---- new ne5 bugs (RXQC-32+), with masked request/response per cited Correlation ID ----
const bugs = newBugs.map(b => ({ ...b, ...adoOf(b.rxqc), calls: (b.cids || []).filter(c => calls[c]).slice(0, 4).map(c => { const k = calls[c]; return { endpoint: `${k.method} ${k.route}`, status: k.status, cid: c, errorCode: k.res?.ErrorCode || '', context: k.res?.Context ? JSON.stringify(k.res.Context) : '', req: clip(k.req), res: clip(k.res), files: ['reissue/evidence/riyadhair-ne5/calls.masked.jsonl'] }; }) }));
const cnt = (a, fn) => a.filter(fn).length;
const executed = cases.filter(c => c.status !== 'BLOCKED');
const kpi = { executed: executed.length, pass: cnt(executed, c => c.status === 'PASS'), spec: cnt(bugs, b => b.cls === 'SPEC'), inferred: cnt(bugs, b => b.cls === 'INFERRED'), blocked: cnt(cases, c => c.status === 'BLOCKED'), resolved: 0,
  pnrs: pnrs.length, voided: cnt(pnrs, p => p.voided), suite: 0, edge: 0, life: 0, pending: 0,
  label: `${RT.rows.length} Notion bugs retested + ${RT.extra.length} matrix / search-only checks; ${cnt(cases, c => c.status === 'BLOCKED')} not executable (out of scope / test data)` };
const fixedLike = (r) => /^(FIXED|WORKS AS DESIGNED|UNBLOCKED: PASS|STILL PASS|NOT REPRODUCED)/.test(r);
const retest = { date: '2026-12-04 on ne5', intro: `Retest of RXQC-2..27 on ne5 (RiyadhAir, KSA) on 2026-12-04, after a gate check (attempt 1 at 21:00 UTC: Eligibility 409 "RiyadhAir does not exists", same as RXQC-28, which was Closed on 2026-12-05 as not a code bug (reissue verified end-to-end on ne5); attempt 2 at ~21:24 UTC: full chain PASS). Every case booked its own fresh PNR (Search -> FareConfirm -> Book) and voided it the same day. ${RT.rows.filter(r => fixedLike(r.result)).length} rows looked fixed / as designed. Notion statuses after the QC owner's triage on 2026-12-05: 14 Closed as verified fixed; RXQC-3, 9, 10, 26, 27 Closed as outside reissue scope (booking / void / seat service); RXQC-17, 24, 25 Blocked pending PO decision; RXQC-7 Blocked (supplier prices the new Lite trip at the original 404 SAR base; PO decision); RXQC-21, 22 Closed as outside the current RiyadhAir-only scope. Also 2026-12-05: RXQC-29 Closed (supplier sends no RBD; rbd null in all 11,059 ne5 entries), RXQC-30/31 Closed (Search/Booking mappers, outside reissue scope), RXQC-32/33 Blocked pending PO decision.`, rows: RT.rows.map(r => ({ ...r, title: titleOf[r.id] || '' })).concat(RT.extra.map(x => ({ id: x.id, title: EXTRA_TITLE[x.id] || x.id, notionStatus: 'not logged', dev: '', result: x.result, note: L.maskText(x.note || ''), http: x.http || [], cids: x.cids || [] }))) };
const audit = { intro: 'Price and flag reconciliation on ne5 for every booking and reissue chain (each on its own fresh PNR). Per step: total = base + tax, sum of taxes = tax, per-pax rows x count = total, segment / price class / baggage refs resolve, modifyPrice baseDiff + taxDiff = payable without penalty, + penalty = totalPayable. Cross-step: Search -> FareConfirm -> Retrieve after Book; Reshop -> Reprice -> Exchange -> Retrieve after Exchange (price and flags); modifyPrice differences vs (new - replaced ticket), per tax code.',
  flows: Object.entries(RT.audit || {}).map(([flow, fl]) => ({ flow, steps: fl.steps, cross: fl.cross, issueCount: fl.steps.reduce((n, s) => n + (s.priceIssues || []).length + ((s.flags && s.flags.issues) || []).length, 0) + fl.cross.reduce((n, c) => n + c.issues.length, 0) })) };
const data = {
  meta: { env: 'ne5', host: L.BASE, supplier: L.SUPPLIER, selector: L.SELECTOR, runDate: '2026-12-04', author: AUTHOR, generated: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    note: `ne5 run, 2026-12-04: gate check, retest of Notion QC Bugs RXQC-2..27 (sections "[Retest 2026-12-04 on ne5]"), reissue price & flag audit, passenger / itinerary matrix. One fresh PNR per case; ${cnt(pnrs, p => p.voided)}/${pnrs.length} PNRs voided the same day. New ne5 findings: ${bugs.map(b => b.rxqc).join(', ') || 'none'}. Azure DevOps (2026-12-06): Bugs #79720-#79727 (RXQC-2, 6, 11, 12, 14, 15, 16, 23; Resolved, verified on ne5) and #79729-#79732 (RXQC-24, 25, 32, 33; Active, pending PO) under User Story #69742.` },
  kpi, bugs, cases, matrix, pnrs, retest, audit,
  matrixNote: 'Coverage of itinerary shapes and change types on ne5 (RiyadhAir, KSA). Every row used its own fresh PNR. Hover a case chip for its result note.',
  pnrNote: 'One fresh PNR per test case; every PNR was voided (or the hold cancelled) the same day. Ticket numbers are not shown. On ne5, Void of a plain ticket reports ticketStatus "Voided"; a later Retrieve still returns 409 NDC-INT-BYP-A0008 (RXQC-3/9/10).',
};
const json = L.maskText(JSON.stringify(data)).replace(/</g, '\\u003c'); JSON.parse(json);
const html = fs.readFileSync(path.join(HERE, 'rx_report_template.html'), 'utf8').replace('/*__DATA__*/', () => json);
// ---- leak scan: API key + every booking secret of every state file ----
const secrets = []; const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(['api key', fs.readFileSync(kf, 'utf8').trim()]);
const states = [st, ...['rx_ne7_state.json', 'rx_ne7_state_20261204.json'].map(x => path.join(os.homedir(), '.ndc', x)).filter(fs.existsSync).map(x => JSON.parse(fs.readFileSync(x, 'utf8')))];
for (const s of states) for (const b of Object.values(s.bookings || {})) { if (b.bookingToken) secrets.push(['bookingToken', b.bookingToken]); if (b.surName) secrets.push(['surname', b.surName]); for (const t of b.tickets || []) if (t.n) secrets.push(['ticket', t.n]); }
const GIVEN = ['Ahmed', 'Omar', 'Khaled', 'Youssef', 'Hassan', 'Tarek', 'Karim', 'Samir', 'Nabil', 'Adam', 'Ali', 'Hamza', 'Ziad', 'Malek', 'Yassin', 'Fares', 'Selim', 'Rami', 'Taha', 'Eyad', 'Nour', 'Badr', 'Jad', 'Amr', 'Fadi', 'Sami', 'Wael', 'Automation'];
const leaks = [...new Set(secrets.filter(([, v]) => v && v.length >= 5 && html.includes(v)).map(([k]) => k))];
if (GIVEN.some(n => new RegExp(`\\b${n}\\b`).test(html))) leaks.push('passenger name');
const ticketLike = (html.match(/\b\d{3}-?\d{10}\b/g) || []).length;
const keyHeader = /x-api-key"?\s*[:=]\s*"?(?!<masked>|\*)[A-Za-z0-9]{8,}/i.test(html);
if (leaks.length || ticketLike || keyHeader) { console.log('LEAK CHECK FAILED', leaks, 'ticket-like', ticketLike, 'api-key header', keyHeader); process.exit(2); }
fs.writeFileSync(OUT, html);
console.log('wrote', path.relative(path.dirname(WS), OUT), (html.length / 1024).toFixed(0) + ' KB', JSON.stringify(kpi), 'bugs', bugs.length, 'cases', cases.length, 'flows', audit.flows.length, 'leak check OK (', secrets.length, 'secrets )');
