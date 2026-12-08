// EgyptAir Reissue – Reshop: round trip, outbound moved after the inbound date (out-of-order itinerary).
// Full clean chain on one fresh PNR, staging: Search -> FareConfirm -> AddPassengerDetails -> Book -> Retrieve ->
// Eligibility -> Reshop (outbound after inbound) -> Reprice -> Exchange -> Retrieve (post-exchange), then Void the same day.
// The API key comes from NDC_API_KEY at runtime only. Evidence: one raw NN_<Endpoint>_req_res.json per call
// (credentials redacted only: x-api-key, bookingToken, Authorization/PAT/password/PCC values).
// usage: NDC_BASE=... NDC_SUPPLIER=EgyptAir NDC_SELECTOR=EGY node ooo_roundtrip.mjs probe|run|void <evidenceDir>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const MODE = process.argv[2], DIR = path.resolve(process.argv[3] || '.');
fs.mkdirSync(DIR, { recursive: true });
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', 'egy_ooo_state.json'); // bookingToken lives outside the workspace
const L = await import('../lib.mjs');

const OUT = '2027-01-06T00:00:00', IN = '2027-01-13T00:00:00', NEW_OUT = '2027-01-21T00:00:00';
const O = 'CAI', D = 'DXB';
const ENDPOINT = (route) => route.split('/').pop();
let n = 0;
function save(rec, label = '') {
  n++; const m = L.mask(rec); const ep = ENDPOINT(rec.route);
  const file = `${String(n).padStart(2, '0')}_${label || ep}_req_res.json`;
  fs.writeFileSync(path.join(DIR, file), JSON.stringify({
    step: n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR,
    executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
    request: { headers: { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: rec.correlationId, 'x-api-key': '<redacted>' }, body: m.req },
    response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken).' }, null, 2));
  const err = rec.status >= 400 ? ' ' + JSON.stringify(rec.res).slice(0, 220) : '';
  console.log(`${file}  HTTP ${rec.status}  cid ${rec.correlationId}  ${rec.ms}ms${err}`);
  return rec;
}
const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const retrSegs = (res) => Object.values(res?.flightSegments || {}).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`);
const st = L.loadState(); st.bookings ||= {};

if (MODE === 'probe') { // no booking: checks the key, the supplier name and that the round trip prices
  const s = await L.search({ searchCriteria: [{ origin: O, destination: D, date: OUT }, { origin: D, destination: O, date: IN }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false });
  console.log('Search', s.status, s.correlationId, 'offers', s.res?.offers?.length ?? 0, s.status >= 400 ? JSON.stringify(s.res).slice(0, 300) : '');
  if (s.res?.offers?.[0]) console.log('first offer:', itin(s.res, s.res.offers[0]));
  process.exit(0);
}
if (MODE === 'run') {
  if (Object.keys(st.bookings).length) throw new Error('state already holds a booking; every run books a fresh PNR (delete the state file after its PNR is voided)');
  const stop = (why) => { console.log('STOP:', why); L.saveState(st); process.exit(1); };
  const s = save(await L.search({ searchCriteria: [{ origin: O, destination: D, date: OUT }, { origin: D, destination: O, date: IN }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false }), 'Search');
  if (s.status !== 200 || !s.res?.offers?.length) stop('Search');
  const offer = s.res.offers.find(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'MS')) || s.res.offers[0];
  console.log('  booked offer:', itin(s.res, offer));
  const fc = save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }), 'FareConfirm'); if (fc.status !== 200) stop('FareConfirm');
  const pp = L.buildPax({ ADT: 1 });
  const ap = save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), 'AddPassengerDetails'); if (ap.status !== 200) stop('AddPassengerDetails');
  const b = save(await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), 'Book'); if (b.status !== 200 || !b.res?.pnr) stop('Book');
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, createdAt: new Date().toISOString(), voided: false };
  st.bookings.OOO = bk; L.saveState(st); console.log('  PNR', bk.pnr, 'gdsPNR', bk.gdsPNR);
  const id = L.idOf(bk);
  const r1 = save(await L.retrieve({ ...id, surName: bk.surName }), 'Retrieve'); console.log('  segments:', retrSegs(r1.res).join(' | '), '| tickets', L.tickets(r1.res).map(t => t.ticketStatus).join(','));
  const el = save(await L.eligibility(id), 'Eligibility'); if (el.status !== 200) stop('Eligibility');
  const rs = save(await L.reshop({ ...id, searchCriteria: [{ origin: O, destination: D, date: NEW_OUT }, { origin: D, destination: O, date: IN }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }] }), 'Reshop');
  if (rs.status !== 200 || !rs.res?.offers?.length) { console.log('Reshop rejected or empty (expected behaviour):', JSON.stringify(rs.res).slice(0, 400)); L.saveState(st); process.exit(0); }
  console.log('  Reshop offers', rs.res.offers.length);
  const ro = rs.res.offers.find(o => segsOf(rs.res, o).some(x => x.departureDateTime?.startsWith('2027-01-21'))) || rs.res.offers[0];
  console.log('  chosen offer:', itin(rs.res, ro));
  const rp = save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: ro.offerId }), 'Reprice'); if (rp.status !== 200) stop('Reprice');
  console.log('  modifyPrice:', JSON.stringify(rp.res?.selectedOffer?.modifyPrice ?? rp.res?.modifyPrice ?? null).slice(0, 300));
  const ex = save(await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }), 'Exchange');
  if (ex.res?.bookingToken) { bk.bookingToken = ex.res.bookingToken; L.saveState(st); }
  if (ex.status !== 200) stop('Exchange');
  const r2 = save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange');
  console.log('  after exchange segments:', retrSegs(r2.res).join(' | '), '| tickets', L.tickets(r2.res).map(t => `${t.ticketStatus}`).join(','), '| bookingStatus', r2.res?.bookingStatus);
  L.saveState(st); process.exit(0);
}
if (MODE === 'void') { // cleanup only; not part of the bug evidence chain
  const bk = st.bookings.OOO; if (!bk) { console.log('no booking in state'); process.exit(0); }
  const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const tk = L.tickets(r.res).filter(t => t.ticketStatus !== 'Voided');
  console.log('before void:', r.status, r.res?.bookingStatus, L.tickets(r.res).map(t => t.ticketStatus).join(','));
  if (tk.length) { const v = await L.voidTickets({ ...L.idOf(bk), surName: bk.surName, voidTickets: tk.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) });
    console.log('Void', v.status, v.correlationId, v.status >= 400 ? JSON.stringify(v.res).slice(0, 300) : ''); bk.voidCid = v.correlationId; }
  const r2 = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(t => t.ticketStatus !== 'Voided');
  console.log('after void:', r2.status, r2.res?.bookingStatus, L.tickets(r2.res).map(t => t.ticketStatus).join(','));
  bk.voided = r2.status === 200 && left.length === 0; L.saveState(st); console.log('voided:', bk.voided);
}
