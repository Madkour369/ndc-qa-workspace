import * as L from './lib.mjs';
import fs from 'node:fs';
import { PASS, FAIL, BLOCKED, runCase } from './lib.mjs';
const st = L.loadState(); const bk = (k) => L.BK(st, k);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const tk = (r) => L.tickets(r.res);
const log = fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l));
const bodyOf = (r) => String(r.res?.ErrorMessage ?? r.res?.errorMessage ?? '').slice(0, 80) + ' ' + JSON.stringify(r.res?.Context ?? r.res?.context ?? '').slice(0, 140);
async function retr(b) { let r; for (let i = 0; i < 4; i++) { r = await L.retrieve({ ...L.idOf(b), surName: b.surName }); if (r.status === 200) return r; await sleep(6000); } return r; }

// ---- B: record the successful void (probeVoid.mjs, voidTickets omitted) ----
{ const vcall = log.filter(c => c.route.endsWith('FlightBooking/Void') && c.status === 200 && JSON.stringify(c.res).includes('91022013784516'))[0];
  st.bookings.B.rec.voided = true; st.bookings.B.rec.finalStatus = 'Voided (only with voidTickets omitted; voiding "all current tickets" returned 400)'; st.bookings.B.rec.tickets = (vcall?.res?.voidedTickets || []).map(t => `${t.ticketNumber}(${t.ticketStatus})`); st.bookings.B.rec.voidCid = vcall?.correlationId; st.bookings.B.rec.bookingStatus = 'Retrieve 409 Order Canceled'; }

// ---- CAPCHECK (from the probe1 log: 4 Search calls) ----
{ const p1 = fs.readFileSync(process.env.NDC_LOG.replace('calls_all', 'calls_probe1'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); const ss = p1.filter(c => c.route.endsWith('FlightSearch/Search')).slice(0, 4);
  const cids = ss.map(c => c.correlationId);
  st.results['TC-CAPCHECK-OMANAIRV17-POS-01'] = { id: 'TC-CAPCHECK-OMANAIRV17-POS-01', status: ss.length === 4 && ss.every(c => c.status === 200 && c.res.offers?.length) ? 'PASS' : 'FAIL', note: `Search OmanAirV17/EGY DXB->MCT and MCT->DXB at D+30 and D+37: ${ss.map(c => c.status + '/' + c.res.offers?.length + ' offers').join(', ')}`, cids };
  console.log('[CAPCHECK]', st.results['TC-CAPCHECK-OMANAIRV17-POS-01'].status); }

// ---- NEGHOP7/8/9 on E (never reissued) ----
{ const E = bk('E'); const before = await retr(E); const bT = tk(before).map(t => t.ticketNumber).sort().join();
  const pax = L.paxArray(E.pax); const crit = [{ origin: 'DXB', destination: 'MCT', date: L.dplus(37) }];
  // hop 7: Reshop with unknown pnr
  const h7 = await L.reshop({ ...L.idOf(E), pnr: 'ZZZZZZ', searchCriteria: crit, passengers: pax }); const a7 = await retr(E);
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP7', async () => h7.status === 409 && tk(a7).map(t => t.ticketNumber).sort().join() === bT ? PASS(`Reshop with pnr=ZZZZZZ rejected 409 (${bodyOf(h7)}); later hops not run; booking unchanged`) : FAIL(`Reshop HTTP ${h7.status} ${bodyOf(h7)}; tickets unchanged=${tk(a7).map(t => t.ticketNumber).sort().join() === bT}`, { ev: [h7, a7], inferred: true }));
  // hop 8: Reprice with invalid offer id
  const rs = await L.reshopFor(E, crit); const h8 = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: 'INVALID-OFFER' }); const a8 = await retr(E);
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP8', async () => [400, 409].includes(h8.status) && tk(a8).map(t => t.ticketNumber).sort().join() === bT ? PASS(`Reprice with INVALID-OFFER rejected ${h8.status}; Exchange not run; booking unchanged`) : FAIL(`Reprice HTTP ${h8.status} ${bodyOf(h8)}`, { ev: [rs, h8, a8], inferred: true }));
  // hop 9: Exchange with invalid offer id but valid (repriced) responseId
  const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }); const h9 = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: 'INVALID-OFFER' }); const a9 = await retr(E);
  const unchanged = tk(a9).map(t => t.ticketNumber).sort().join() === bT && Object.values(a9.res.flightSegments || {}).some(s => s.departureDateTime.startsWith(L.dplus(30).slice(0, 10)));
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP9', async () => [400, 409].includes(h9.status) && unchanged ? PASS(`Exchange with INVALID-OFFER rejected ${h9.status}; Retrieve shows original itinerary and tickets`) : FAIL(`Exchange HTTP ${h9.status} ${bodyOf(h9)}; unchanged=${unchanged}`, { ev: [rs, rp, h9, a9], inferred: true })); }

// ---- SEC-01: error bodies must not expose supplier credentials / raw supplier payloads ----
{ const leaky = log.filter(c => c.route.includes('api/v2/Reissue') && c.status >= 400 && typeof c.res === 'object' && /OriginalSupplierRequest/i.test(JSON.stringify(c.res)) && c.res.OriginalSupplierRequest);
  const sample = leaky[0]; const reqTxt = String(sample?.res?.OriginalSupplierRequest || '');
  const exposes = ['pseudocity', 'agt=', 'agy=', 'agent user'].filter(k => reqTxt.includes(k));
  await runCase(st, 'TC-REISSUE-SEC-01', async () => leaky.length ? FAIL(`${leaky.length} Reissue error responses (HTTP ${[...new Set(leaky.map(c => c.status))]}) include OriginalSupplierRequest/OriginalSupplierResponse (raw supplier SOAP). The request exposes ${exposes.join(', ')} (PCC, agent id, agency id; u/p/agtpwd are masked with ***)`, { ev: [sample] }) : PASS('no raw supplier payloads in error bodies')); }

// ---- BLOCKED by scope / data ----
await runCase(st, 'TC-REISSUE-BIZ-10', async () => BLOCKED('not executed: needs a booking with paid ancillary and seat (GetAncillary/SeatMap/Book with selections); outside the approved ticket budget and booking flow'));
await runCase(st, 'TC-REISSUE-BIZ-11', async () => BLOCKED('not executed: needs a booking with paid baggage/seat amounts (same dependency as TC-REISSUE-BIZ-10)'));
await runCase(st, 'FLOW-V2-RI-09', async () => BLOCKED('AegeanV21 run is outside the approved OmanAirV17-only scope; needs a separate supplier-only run with confirmed selector/route'));
await runCase(st, 'FLOW-V2-RI-10', async () => BLOCKED('Ajet run is outside the approved OmanAirV17-only scope; supplier enum is AJet in Swagger; needs a separate supplier-only run'));
L.saveState(st); console.log('block5 done');
