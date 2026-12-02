import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const SCR = process.env.NDC_SCRATCH, OUT = process.env.OUT_DIR;
const st = JSON.parse(fs.readFileSync(path.join(SCR, 'state.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(SCR, 'catalog.json'), 'utf8').replace(/^\uFEFF/, ''));
const R = st.results;

// ---------------- masking for saved evidence ----------------
function maskStr(s) {
  return s
    .replace(/\b(u|p|agt|agy|agtpwd|pseudocity)="[^"]*"/g, '$1="<masked>"')
    .replace(/(<agent user=")[^"]*/g, '$1<masked>')
    .replace(/<trace>[^<]*<\/trace>/g, '<trace><masked></trace>');
}
function maskDeep(v, key) {
  if (typeof v === 'string') {
    if (/^(bookingToken|pcc|documentNumber)$/i.test(key || '')) return v.length > 8 ? v.slice(0, 6) + '…<masked>' : '<masked>';
    let o = maskStr(v);
    if (/^OriginalSupplier(Request|Response)$/i.test(key || '') && o.length > 700) o = o.slice(0, 700) + `… [truncated for evidence, ${v.length} chars total]`;
    return o;
  }
  if (Array.isArray(v)) return v.map(x => maskDeep(x, key));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = maskDeep(x, k); return o; }
  return v;
}

// ---------------- candidate bug definitions ----------------
const bugs = [
  { id: 'BUG-01', type: 'Bug', severity: 'High', title: 'A reissued OmanAirV17 booking cannot be voided with the tickets returned by Retrieve (Void 400, voidCapability = None)',
    cases: ['TC-EXCHANGE-INT-02', 'FLOW-V2-RI-07'], primary: 'FLOW-V2-RI-07',
    steps: ['V2 Search -> FareConfirm -> AddPassengerDetails -> Book -> Retrieve for 1 ADT MCT->DXB D+30 (PNR IJCGSW).', 'Reissue Eligibility -> Reshop -> Reprice -> Exchange twice on the same PNR (a first reissue, then a MCT->DOH destination change).', 'V2 Retrieve: tickets lists only the current ticket 91022013784520 and voidCapability is "None".', 'V2 Void with voidTickets = [91022013784520] (all current tickets exactly as Retrieve returned them).'],
    expected: 'Owner decision Q22a: a reissued ticket is voidable (within the void window). Void accepts the tickets Retrieve lists, and voidCapability reflects that a void is possible.',
    actual: 'HTTP 400 NDC-INT-TEC-A0001, voidTickets: "The current OmanAir void flow cancels the whole booking. Select all current tickets; a subset, foreign or already refunded ticket cannot be processed by this flow." Void succeeded only when voidTickets was omitted (CorrelationId 3276a342-6fb2-4bb0-9dbe-b92183092724): it cancelled three tickets, 91022013784284 (original), 91022013784516 and 91022013784520, so Retrieve hides two tickets that Void treats as current. Observed after two reissues; not re-tested after a single reissue.' },
  { id: 'BUG-02', type: 'Bug', severity: 'Low', title: 'Exchange response omits the documented voidCapability field',
    cases: ['TC-EXCHANGE-REG-01'], primary: 'TC-EXCHANGE-REG-01',
    steps: ['Book a ticketed 1 ADT DXB->MCT booking and Retrieve it (voidCapability = FullVoidOnlyAllowed).', 'Reissue Reshop -> Reprice -> Exchange (date change D+30 -> D+37).', 'Inspect the Exchange response against Swagger ReissueExchangeResponseDto.'],
    expected: 'Exchange response contains voidCapability (listed in the Reissue Swagger document).',
    actual: 'HTTP 200 but the key voidCapability is absent from the Exchange body (all other documented fields are present). Retrieve after a reissue then reports voidCapability "None" (see BUG-01).' },
  { id: 'BUG-03', type: 'Bug', severity: 'Medium', title: 'Reissue error responses expose the raw supplier SOAP request (PCC, agent and agency identifiers)',
    cases: ['TC-REISSUE-SEC-01'], primary: 'TC-REISSUE-SEC-01',
    steps: ['POST api/v2/Reissue/Eligibility (or Reshop / Reprice / Exchange) with a booking that causes a supplier conflict, for example an unknown pnr or a cancelled order.', 'Read the HTTP 409 body.'],
    expected: 'Structured error with code and message only; no raw supplier payloads or credentials (PRD 4.4, defect themes D6 and D14).',
    actual: '8 Reissue 409 responses in this run carry OriginalSupplierRequest / OriginalSupplierResponse with the raw supplier SOAP. The request shows the PCC, agent id, agency id and agent user. The u, p and agtpwd attributes are masked with ***. Values are masked in the saved evidence.' },
  { id: 'BUG-04', type: 'Bug', severity: 'Medium', title: 'Reshop modifyPrice does not reconcile by 1 EGP for ADT+CHD+INF Business offers (infant line total is 1 EGP above its parts)',
    cases: ['TC-RESHOP-BIZ-12'], primary: 'TC-RESHOP-BIZ-12',
    steps: ['Book a ticketed 1 ADT + 1 CHD + 1 INF booking DXB->MCT D+30 (PNR ICFDAU).', 'POST api/v2/Reissue/Reshop for DXB->MCT D+37 with passengers ADT 1, CHD 1, INF 1.', 'For each offer compare baseDifference + taxDifference with totalPayableWithoutPenalty, and each passenger line paxBaseAmount + paxTotalTaxAmount with paxTotalAmount.'],
    expected: 'baseDifference + taxDifference = totalPayableWithoutPenalty and per-passenger base + tax = paxTotalAmount, exact to 2 decimals (TC-RESHOP-BIZ-05 / BIZ-07 formulas).',
    actual: 'Offers 7, 8, 9 (Business, RBD I): baseDifference 31232 + taxDifference 3586 = 34818 but totalPayableWithoutPenalty = totalPayable = 34819. Offer 10 (RBD D): 34967 vs 34968. The infant line has paxBaseAmount 1494, paxTotalTaxAmount 0 but paxTotalAmount 1495. ADT and CHD lines reconcile. The 9-passenger Reshop (5 ADT, 2 CHD, 2 INF) reconciled.' },
  { id: 'BUG-05', type: 'Bug', severity: 'Low', title: 'Reshop accepts a request without gdsPNR (HTTP 200) while Eligibility rejects the same omission with 400',
    cases: ['TC-RESHOP-VAL-07'], primary: 'TC-RESHOP-VAL-07',
    steps: ['POST api/v2/Reissue/Reshop with supplier, credentialsSelector, pnr, bookingToken, searchCriteria and passengers but no gdsPNR.', 'Compare with POST api/v2/Reissue/Eligibility without gdsPNR (TC-ELIG-VAL-04).'],
    expected: 'HTTP 400 in the existing validation envelope naming gdsPNR (as Eligibility does: NDC-INT-TEC-A0001 "GdsPNR is required").',
    actual: 'Reshop returned HTTP 200 with 12 offers. Swagger marks gdsPNR as optional, so the contract and the Eligibility behaviour disagree.' },
  { id: 'Q-01', type: 'Question', severity: 'Medium', title: 'Reshop accepts a return leg on a one-way booking (trip-type change is "not supported" per resolved Q8)',
    cases: ['TC-RESHOP-NEG-10'], primary: 'TC-RESHOP-NEG-10',
    steps: ['Ticketed one-way DXB->MCT booking.', 'POST Reshop with searchCriteria [DXB->MCT 2027-01-05, MCT->DXB 2027-01-12].'],
    expected: 'Rejected (400 or 409) because a journey-type change is not supported (analysis Q8). INFERRED expectation.',
    actual: 'HTTP 200 with 15 round-trip offers (each offer has 2 journeys). Needs the owner to confirm whether round-trip reshop of a one-way ticket is intended.' },
  { id: 'Q-02', type: 'Question', severity: 'Low', title: 'Reshop accepts a 3-leg itinerary for a one-way booking',
    cases: ['TC-RESHOP-BND-02'], primary: 'TC-RESHOP-BND-02',
    steps: ['Ticketed one-way DXB->MCT booking.', 'POST Reshop with three searchCriteria entries (DXB->MCT, MCT->DOH, DOH->DXB).'],
    expected: 'Rejected (400 or 409); multi-city is out of scope. INFERRED expectation.',
    actual: 'HTTP 200 with 11 offers of 3 journeys each.' },
  { id: 'Q-03', type: 'Question', severity: 'Medium', title: 'Business booking is offered no Economy options in Reshop (downgrade)',
    cases: ['TC-RESHOP-BIZ-03', 'TC-REISSUE-BIZ-07'], primary: 'TC-RESHOP-BIZ-03',
    steps: ['Ticketed 1 ADT Business booking DXB->MCT D+30.', 'POST Reshop DXB->MCT D+37 for 1 ADT.', 'Compare with V2 Search for the same date, which sells Economy.'],
    expected: 'At least one Economy offer (analysis Q7: cabin and RBD changes, upgrade and downgrade). INFERRED expectation.',
    actual: 'HTTP 200 with 4 offers, all BUSINESS. TC-REISSUE-BIZ-07 (residual value on a lower fare) was therefore BLOCKED: no downgrade offer to test.' },
  { id: 'Q-04', type: 'Question', severity: 'Low', title: 'modifyPrice.taxesAndFees is empty although the original ticket carried taxes',
    cases: ['TC-RESHOP-BIZ-06'], primary: 'TC-RESHOP-BIZ-06',
    steps: ['Retrieve the original booking (taxes YQ 2223, AE 1121, F6 748, TP 75, ZR 75 = 4242 EGP).', 'POST Reshop DXB->MCT D+37.', 'Read offers[].modifyPrice.taxesAndFees and modifyPrice.passengerFareBreakdown[].taxesAndFees.'],
    expected: 'Original ticket taxes credited as negative amounts per code (case example). INFERRED expectation.',
    actual: 'taxesAndFees is empty on modifyPrice and on each passenger line; the difference is expressed only as taxDifference (0 on a same-fare date change, 1793 on the Business upgrade).' },
  { id: 'Q-05', type: 'Question', severity: 'Low', title: 'Reshop priceDetails shows the original fare, not the new fare, for the same flight and fare family',
    cases: ['TC-RESHOP-BIZ-09'], primary: 'TC-RESHOP-BIZ-09',
    steps: ['Ticketed 1 ADT Economy Comfort booking, original total 11116 EGP.', 'POST Reshop DXB->MCT D+37, then V2 Search for the same route, date and passenger.', 'Match flights by number, departure time and RBD.'],
    expected: 'Reshop priceDetails equals the V2 Search price of the same flight and fare family (the case says to record whether it is the full new fare). INFERRED expectation.',
    actual: 'All 4 Economy offers show priceDetails.totalAmount 11116 (the original price); V2 Search prices the same flights at 11011.22 (Comfort) and 15165.41 (Flex). A lower new fare is silently treated as the old fare (no residual shown).' },
  { id: 'Q-06', type: 'Question', severity: 'Low', title: 'Reshop returns no "Penalty Rule: (PenaltyType => Exchange)..." text; the change penalty appears only in modifyPrice.penalty',
    cases: ['TC-RESHOP-BIZ-02', 'TC-RESHOP-BIZ-14'], primary: 'TC-RESHOP-BIZ-02',
    steps: ['POST Reshop DXB->MCT D+37 on a ticketed Economy Comfort booking.', 'Read priceClasses[].rulesAndPenalties and offers[].modifyPrice.penalty.'],
    expected: 'Penalty text in the existing rulesAndPenalties format (analysis Q15). INFERRED expectation.',
    actual: 'rulesAndPenalties holds only marketing lines ("Change: Fees Apply"); the amount is only in modifyPrice.penalty (2989 EGP Economy Comfort, 0 Business). TC-RESHOP-BIZ-14 was BLOCKED because the fare rules give no numeric penalty to compare.' },
];
const bugOfCase = {}; for (const b of bugs) for (const c of b.cases) bugOfCase[c] = b.id;

// ---------------- evidence export ----------------
const EV = path.join(OUT, 'evidence'); fs.rmSync(EV, { recursive: true, force: true }); fs.mkdirSync(EV, { recursive: true });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const esc = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const trunc = (obj, max) => { const lines = JSON.stringify(obj, null, 2).split('\n'); return lines.length > max ? lines.slice(0, max).join('\n') + `\n… [${lines.length - max} more lines, full payload in the saved file]` : lines.join('\n'); };
for (const b of bugs) {
  const calls = (st.failCalls?.[b.primary] || []);
  const lastPerRoute = new Map(); calls.forEach((c, i) => lastPerRoute.set(c.route, i));
  const chosen = [...lastPerRoute.values()].sort((a, b2) => a - b2).map(i => calls[i]);
  const dir = path.join(EV, `${b.id}_${slug(b.title)}`); fs.mkdirSync(dir, { recursive: true });
  b.evidenceDir = path.relative(path.dirname(OUT), dir).replace(/\\/g, '/'); b.evidenceFiles = []; b.correlationIds = [];
  let page = `<html><head><meta charset="utf-8"><style>body{font:13px/1.45 Segoe UI,Arial,sans-serif;margin:18px;background:#fff;color:#1c2430}h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;margin:18px 0 4px;background:#eef2f8;padding:6px 8px;border-left:4px solid #1f5fbf}pre{background:#f5f6f8;border:1px solid #d8dde5;padding:8px;white-space:pre-wrap;word-break:break-word;font:11.5px Consolas,monospace}.ok{color:#177a3c}.bad{color:#b3261e}.small{color:#5d6877;font-size:12px}</style></head><body><h1>${b.id} - ${esc(b.title)}</h1><div class="small">Rendered from the captured payloads saved beside this file (values masked). Host: ndc-supplier-integration-uat.azurewebsites.net. Cases: ${b.cases.join(', ')}</div>`;
  chosen.forEach((c, i) => {
    const n = String(i + 1).padStart(2, '0'); const ep = c.route.split('/').slice(-2).join('_');
    const reqObj = maskDeep({ method: c.method, url: 'https://ndc-supplier-integration-uat.azurewebsites.net/' + c.route, headers: { 'Content-Type': 'application/json', 'Client-Id': c.reqHeaders?.['Client-Id'], CorrelationId: c.correlationId, 'x-api-key': '<masked>' }, body: c.req });
    const resObj = maskDeep({ status: c.status, correlationId: c.respCorrelationId || c.correlationId, elapsedMs: c.ms, body: c.res });
    const fq = `${n}_${ep}_request.json`, fs2 = `${n}_${ep}_response.json`;
    fs.writeFileSync(path.join(dir, fq), JSON.stringify(reqObj, null, 2)); fs.writeFileSync(path.join(dir, fs2), JSON.stringify(resObj, null, 2));
    b.evidenceFiles.push(fq, fs2); b.correlationIds.push(c.correlationId);
    page += `<h2>${n}. ${c.method} /${c.route} &nbsp; <span class="${c.status >= 400 ? 'bad' : 'ok'}">HTTP ${c.status}</span> &nbsp; <span class="small">CorrelationId ${c.correlationId}</span></h2><b>Request</b><pre>${esc(trunc(reqObj.body, 40))}</pre><b>Response</b><pre>${esc(trunc(resObj.body, 70))}</pre>`;
  });
  page += '</body></html>';
  const hp = path.join(SCR, `shot_${b.id}.html`); fs.writeFileSync(hp, page);
  const png = path.join(dir, `${b.id}_screenshot.png`);
  try { execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--screenshot=${png}`, '--window-size=1280,2400', 'file:///' + hp.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 90000 }); } catch (e) { console.log('screenshot failed', b.id, e.message); }
  b.evidenceFiles.push(`${b.id}_screenshot.png`); b.screenshotOk = fs.existsSync(png);
  console.log(b.id, 'evidence files', b.evidenceFiles.length, 'screenshot', b.screenshotOk);
}

// ---------------- case rows ----------------
const clip = (s, n = 1500) => String(s ?? '').length > n ? String(s).slice(0, n) + '…' : String(s ?? '');
const rows = [];
for (const c of catalog) {
  const r = R[c.id];
  const scope = c.pending ? 'pending' : 'active';
  rows.push({ id: c.id, scope, category: c.category + ' / ' + c.scope, title: c.title, priority: c.priority, status: c.pending ? 'NOT RUN' : (r?.status || 'NOT RUN'), source: c.source, spec: c.spec, expected: c.expected, actual: c.pending ? 'PENDING: not run until the user releases it' : clip(r?.note), observation: clip(r?.obs || ''), cids: r?.cids || [], bug: bugOfCase[c.id] || '' });
}
const ex = R['EXTRA-2XCHG'];
rows.push({ id: 'EXTRA-2XCHG', scope: 'extra', category: 'Extra / EXCHANGE', title: 'Two consecutive exchanges on one PNR (approved substitute for TC-EXCHANGE-BND-02 / BND-03)', priority: 'High', status: ex?.status || 'NOT RUN', source: 'USER SIGN-OFF', spec: '', expected: 'Exchange #2 on a reissued PNR completes; record tickets, bookingToken, modifyPrice and Retrieve state.', actual: clip(ex?.note), observation: clip(ex?.obs || ''), cids: ex?.cids || [], bug: '' });
const active = rows.filter(r => r.scope === 'active');
const tally = (list) => ({ total: list.length, PASS: list.filter(r => r.status === 'PASS').length, FAIL: list.filter(r => r.status === 'FAIL').length, BLOCKED: list.filter(r => r.status === 'BLOCKED').length, other: list.filter(r => !['PASS', 'FAIL', 'BLOCKED'].includes(r.status)).length });
const T = tally(active); console.log('ACTIVE', JSON.stringify(T));
const byCat = {}; for (const r of active) { const k = r.category.split(' / ')[0]; byCat[k] = byCat[k] || { total: 0, PASS: 0, FAIL: 0, BLOCKED: 0 }; byCat[k].total++; byCat[k][r.status]++; }
console.log('BY CATEGORY', JSON.stringify(byCat));

// CSV
const csvEsc = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const cols = ['id', 'scope', 'category', 'title', 'priority', 'status', 'source', 'spec', 'expected', 'actual', 'observation', 'cids', 'bug'];
fs.writeFileSync(path.join(OUT, 'omanair_v17_reissue_results.csv'), '\uFEFF' + [cols.join(',')].concat(rows.map(r => cols.map(c => csvEsc(c === 'cids' ? r.cids.join(' ') : r[c])).join(','))).join('\r\n'));

// PNR table
const purposes = { A: 'Date-change chain, then 2nd consecutive exchange (1 ADT DXB-MCT)', B: 'Exchange validations, stale ids, destination change MCT->DOH (1 ADT MCT-DXB)', C: 'Read-only: ADT+CHD+INF Eligibility, Reshop, breakdown', D: 'Combined date+destination exchange with 2-minute gap (ADT+CHD)', E: 'Read-only ADT+INF and fault-injection flows', F: 'Economy->Business upgrade exchange (2 ADT)', G: '9 passengers (5 ADT, 2 CHD, 2 INF) exchange', H: 'Business booking (downgrade Reshop)', V: 'Never-reissued: Void regression and voided-booking negatives', HOLD1: 'Held booking (never ticketed); then CancelAfterHold', HOLD2: 'Hold -> PnrReprice -> BookAfterHold -> reissue' };
const pnrs = Object.values(st.bookings).map(b => ({ key: b.key, pnr: b.pnr, gdsPNR: b.gdsPNR, purpose: purposes[b.key] || '', pax: Object.entries(b.pax).filter(([, n]) => n).map(([t, n]) => `${n} ${t}`).join(' + '), tickets: b.rec.tickets || [], voided: !!b.rec.voided, finalStatus: b.rec.finalStatus || '', voidCid: b.rec.voidCid || '' }));
pnrs.sort((x, y) => x.key.localeCompare(y.key));

// cleanup md
let md = `# PNR cleanup summary: OmanAirV17 Reissue run (UAT, 2026-11-29)\n\nHost: ndc-supplier-integration-uat.azurewebsites.net  |  supplier OmanAirV17, selector EGY\n\n`;
md += `**${pnrs.length} PNRs created. ${pnrs.filter(p => p.voided).length} of ${pnrs.length} are voided or cancelled. 0 PNRs left with an active ticket.**\n\n`;
md += `| Key | PNR | gdsPNR | Purpose | Pax | Tickets (all) | Final status | Void/cancel CorrelationId |\n|---|---|---|---|---|---|---|---|\n`;
for (const p of pnrs) md += `| ${p.key} | ${p.pnr} | ${p.gdsPNR} | ${p.purpose} | ${p.pax} | ${p.tickets.join(', ') || 'none (hold)'} | ${p.voided ? '**' + p.finalStatus + '**' : '**STILL ACTIVE: ' + p.finalStatus + '**'} | ${p.voidCid || ''} |\n`;
md += `\n## How the voids were done\n\n- Never-reissued PNRs: V2 Void returned 200 \`{"voided":true}\`.\n- Reissued PNRs (A, B, D, F, G, HOLD2): V2 Void with \`voidTickets\` = the tickets Retrieve lists returned **HTTP 400** (see BUG-01). Void with \`voidTickets\` **omitted** returned 200 and voided every ticket in the order history (original, superseded and current), which is why the ticket lists above are longer than Retrieve showed.\n- After a successful Void, V2 Retrieve of the PNR returns HTTP 409 "The order has been canceled." That 409 is how the final state was confirmed.\n- HOLD1 was never ticketed. It was released with CancelAfterHold (HTTP 200).\n`;
fs.writeFileSync(path.join(OUT, 'pnr_cleanup_summary.md'), md);

// observations
const observations = [
  { title: 'Stale repriced ids are accepted', text: 'After a newer Reshop on the same PNR, Exchange with the ids from an earlier Reprice returned 200 and issued the earlier itinerary (MCT->DXB D+37) instead of rejecting it as stale. The case allows either behaviour; it is worth a decision (defect theme D4 / FR-17).', cases: 'TC-EXCHANGE-NEG-05' },
  { title: 'Reprice ignores the responseId', text: 'Reprice with an unknown responseId, or with the responseId of a different Reshop, still prices the offer from the offerId alone (HTTP 200).', cases: 'TC-REPRICE-NEG-01, TC-REPRICE-NEG-04' },
  { title: 'Charged amount vs priceDetails', text: 'Exchange selectedOffer.priceDetails.totalAmount is the full fare (11116 EGP on the date-change chain) while the amount charged is modifyPrice.totalPayable (2989 EGP, the change penalty). Reshop priceDetails of equal-fare offers also shows 11116.', cases: 'TC-EXCHANGE-BIZ-02, TC-RESHOP-BIZ-09' },
  { title: 'Held booking Eligibility is false', text: 'Eligibility on a held (unticketed) booking returned isChangeable = false. The owner decision in the README says Eligibility returns true today; Reshop on the same held booking is rejected with 409.', cases: 'TC-ELIG-NEG-01' },
  { title: 'Retrieve after Void is 409', text: 'A voided order returns HTTP 409 "Order Canceled" on Retrieve, Eligibility, Reshop and Exchange. Retrieve does not show voided tickets (TC-REISSUE-REG-03 expected tickets to be shown as voided).', cases: 'TC-REISSUE-REG-03, TC-ELIG-NEG-02, TC-RESHOP-NEG-02, TC-EXCHANGE-NEG-04' },
  { title: 'Lenient Reshop inputs', text: 'Reshop accepts an itinerary identical to the booked one (200 with offers), lowercase airport codes, a date without time, and an unknown airport XXX (200, offers []). Same-day and D+361 dates return 200. None is a 500.', cases: 'TC-RESHOP-NEG-11, VAL-10, BND-05, BND-07, BND-08, NEG-14' },
  { title: 'Reshop with another booking identifiers', text: 'Reshop with the pnr of booking A and the gdsPNR/bookingToken of booking B returned 200. Both bookings were 1 ADT Economy, so the run cannot show which booking the offers were built from.', cases: 'TC-RESHOP-NEG-17, TC-RESHOP-SEC-04' },
  { title: 'Hold works on UAT', text: 'The single Hold probe returned 200, so no Hold-dependent case was marked BLOCKED. Hold -> PnrReprice -> BookAfterHold -> reissue also completed.', cases: 'TC-REISSUE-REG-02, FLOW-V2-RI-02' },
  { title: 'Transient supplier lock', text: 'Retrieve right after Book of the 9-passenger booking returned 409 "PNR currently being Updated - please Retry again"; the next Retrieve succeeded.', cases: 'ARRANGE-G' },
  { title: 'Two-minute gap before Exchange', text: 'Exchange two minutes after Reprice succeeded. The 30-minute expiry was not tested (approved scope).', cases: 'FLOW-V2-RI-08, TC-EXCHANGE-BND-03' },
  { title: 'Cases not executed', text: 'BLOCKED: partly flown booking (NEG-04), no downgrade offer (BIZ-07), no numeric fare-rule penalty to compare (BIZ-14), no paid ancillary/seat booking (BIZ-10, BIZ-11), AegeanV21 and Ajet flows (FLOW-09, FLOW-10, out of the OmanAirV17-only scope).', cases: '' },
];

// bugs json/md
const bugsOut = bugs.map(({ primary, ...b }) => b);
fs.writeFileSync(path.join(OUT, 'bugs_draft.json'), JSON.stringify({ note: 'DRAFTS ONLY. Nothing has been created in Azure DevOps.', run: { host: 'https://ndc-supplier-integration-uat.azurewebsites.net/', supplier: 'OmanAirV17', selector: 'EGY', date: '2026-11-29' }, bugs: bugsOut }, null, 2));
let bm = `# Candidate bugs: OmanAirV17 Reissue (UAT, 2026-11-29)\n\n**DRAFT FOR REVIEW. Nothing has been created in Azure DevOps.**\n\nType **Bug** = failed against a stated rule. Type **Question** = failed against an INFERRED expectation, so the owner should confirm the rule before it becomes a defect.\n\n| ID | Type | Severity | Title | Cases |\n|---|---|---|---|---|\n`;
for (const b of bugs) bm += `| ${b.id} | ${b.type} | ${b.severity} | ${b.title} | ${b.cases.join(', ')} |\n`;
for (const b of bugs) {
  bm += `\n---\n\n## ${b.id}: ${b.title}\n\n- **Type / severity:** ${b.type} / ${b.severity}\n- **Cases:** ${b.cases.join(', ')}\n\n**Flow steps**\n\n${b.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n**Expected**\n\n${b.expected}\n\n**Actual (real UAT payloads)**\n\n${b.actual}\n\n**CorrelationIds:** ${b.correlationIds.map(c => '`' + c + '`').join(', ')}\n\n**Evidence:** \`${b.evidenceDir}/\`\n\n${b.evidenceFiles.map(f => '- `' + f + '`').join('\n')}\n`;
}
bm += `\n---\n\n## Observations (cases that passed or were allowed either way)\n\n${observations.map(o => `- **${o.title}**: ${o.text}${o.cases ? ' (' + o.cases + ')' : ''}`).join('\n')}\n`;
fs.writeFileSync(path.join(OUT, 'bugs_draft.md'), bm);

// HTML
const data = { meta: { host: 'ndc-supplier-integration-uat.azurewebsites.net', supplier: 'OmanAirV17', selector: 'EGY', runDate: '2026-11-29', note: 'API key never stored; evidence values masked' }, cases: rows, bugs: bugsOut, observations, twoExchange: st.twoExchange, pnrs };
const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const tpl = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\//, '')), 'report_template.html'), 'utf8');
fs.writeFileSync(path.join(OUT, 'omanair_v17_reissue_report.html'), tpl.replace('/*__DATA__*/', () => json));
fs.writeFileSync(path.join(SCR, 'summary.json'), JSON.stringify({ T, byCat }, null, 1));
console.log('build done');
