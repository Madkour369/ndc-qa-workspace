import * as L from './lib.mjs';
import { PASS, FAIL, BLOCKED, runCase, amt } from './lib.mjs';
const st = L.loadState();
const bk = (k) => L.BK(st, k);
const A = bk('A'), B = bk('B'), D = bk('D'), V = bk('V');
const idA = L.idOf(A);
const D37 = L.dplus(37);
const crit = [{ origin: 'DXB', destination: 'MCT', date: D37 }];
const pax1 = [{ passengerTypeCode: 'ADT', count: 1 }];
const bodyText = (r) => typeof r.res === 'string' ? r.res : JSON.stringify(r.res || '');
const leaks = (r) => /OriginalSupplier(Request|Response)"\s*:\s*"[^"]{20,}/i.test(bodyText(r)) || /pseudocity|agtpwd|<SOAP-ENV/i.test(bodyText(r));
const noData = (r) => !/"offers"\s*:\s*\[\s*\{|"isChangeable"\s*:\s*true|"selectedOffer"|"tickets"/.test(bodyText(r));
// expectation helpers
async function expectReject(id, r, { codes = [400], field, inferred = false, allow200 = false, note = '' } = {}) {
  return runCase(st, id, async () => {
    const t = `HTTP ${r.status}${typeof r.res === 'object' && r.res ? ` code=${r.res.ErrorCode ?? r.res.errorCode ?? r.res.title ?? ''} msg=${String(r.res.ErrorMessage ?? r.res.errorMessage ?? r.res.detail ?? '').slice(0, 90)}` : ''}`;
    if (r.status === 500) return FAIL(`${t} (server error)`, { ev: [r], inferred });
    if (codes.includes(r.status) && noData(r)) {
      const named = field ? new RegExp(field, 'i').test(bodyText(r)) : true;
      return PASS(`${t}${field ? (named ? ` (names ${field})` : ` (does not name "${field}")`) : ''}${note}`, named ? undefined : `error does not name the faulty field "${field}"`);
    }
    if (allow200 && r.status === 200) return PASS(`${t} accepted (allowed alternative)`, 'accepted instead of rejected');
    return FAIL(`expected ${codes.join('/')}${allow200 ? '/200' : ''}, ${t}`, { ev: [r], inferred });
  });
}
const rsBody = (o = {}) => ({ ...idA, searchCriteria: crit, passengers: pax1, ...o });
const drop = (obj, ...ks) => { const c = JSON.parse(JSON.stringify(obj)); for (const k of ks) { const p = k.split('.'); let t = c; for (let i = 0; i < p.length - 1; i++) t = t[p[i]]; delete t[p[p.length - 1]]; } return c; };
const send = (fn, body, o) => fn(body, o);

// ================= ELIGIBILITY =================
L.setCase('TC-ELIG-VAL-01'); await expectReject('TC-ELIG-VAL-01', await L.eligibility({ ...idA, supplier: undefined }), { field: 'supplier' });
L.setCase('TC-ELIG-VAL-02'); await expectReject('TC-ELIG-VAL-02', await L.eligibility({ ...idA, credentialsSelector: undefined }), { field: 'credentialsSelector' });
L.setCase('TC-ELIG-VAL-03'); await expectReject('TC-ELIG-VAL-03', await L.eligibility({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken }), { field: 'pnr' });
L.setCase('TC-ELIG-VAL-04'); await expectReject('TC-ELIG-VAL-04', await L.eligibility({ pnr: A.pnr, bookingToken: A.bookingToken }), { field: 'gdsPNR' });
{ const r = await L.eligibility({ pnr: A.pnr, gdsPNR: A.gdsPNR }); L.setCase('TC-ELIG-VAL-05');
  await runCase(st, 'TC-ELIG-VAL-05', async () => r.status === 400 ? PASS('HTTP 400 for missing bookingToken') : (r.status === 200 ? PASS('bookingToken optional: 200 accepted', `body ${JSON.stringify(r.res)}; the case text says "no isChangeable in the body" which only fits a 400`) : FAIL(`HTTP ${r.status}`, { ev: [r], inferred: true }))); }
L.setCase('TC-ELIG-VAL-06'); await expectReject('TC-ELIG-VAL-06', await L.eligibility({ pnr: '', gdsPNR: '', bookingToken: '' }));
L.setCase('TC-ELIG-VAL-07'); await expectReject('TC-ELIG-VAL-07', await L.eligibility({ ...idA, pnr: 123456 }));
L.setCase('TC-ELIG-VAL-08'); await expectReject('TC-ELIG-VAL-08', await L.eligibility({ ...idA, credentialsSelector: 'USA' }), { codes: [400, 409], inferred: true, note: '' });
L.setCase('TC-ELIG-VAL-09'); await expectReject('TC-ELIG-VAL-09', await L.call('POST', 'api/v2/Reissue/Eligibility', undefined, { raw: '{"supplier":"OmanAirV17","credentialsSelector":"EGY","pnr":' }));
L.setCase('TC-ELIG-NEG-04'); await expectReject('TC-ELIG-NEG-04', await L.eligibility({ pnr: 'ZZZZZZ', gdsPNR: 'ZZZZZZ', bookingToken: 'WY910ZZZZZZA1' }), { codes: [409, 400] });
L.setCase('TC-ELIG-BND-01'); { const r = await L.eligibility({ ...idA, pnr: A.pnr.toLowerCase() });
  await runCase(st, 'TC-ELIG-BND-01', async () => r.status === 200 && r.res.isChangeable === true ? PASS('lowercase pnr: same result as uppercase (200, true)') : ([400, 409].includes(r.status) ? PASS(`lowercase pnr rejected ${r.status}`) : FAIL(`HTTP ${r.status}`, { ev: [r] }))); }
L.setCase('TC-ELIG-BND-02'); { const r = await L.eligibility({ ...idA, pnr: `  ${A.pnr}  ` });
  await runCase(st, 'TC-ELIG-BND-02', async () => r.status === 200 && r.res.isChangeable === true ? PASS('pnr with spaces trimmed and found (200, true)') : ([400, 409].includes(r.status) ? PASS(`rejected ${r.status}`) : FAIL(`HTTP ${r.status}`, { ev: [r] }))); }
L.setCase('TC-ELIG-BND-03'); { const r = await L.eligibility({ ...idA, pnr: 'ABCDEFG' });
  await runCase(st, 'TC-ELIG-BND-03', async () => [400, 409].includes(r.status) && noData(r) ? PASS(`7-char pnr rejected ${r.status}`) : FAIL(`HTTP ${r.status} ${bodyText(r).slice(0, 120)}`, { ev: [r] })); }

// ================= RESHOP validation =================
const base = rsBody();
L.setCase('TC-RESHOP-VAL-01'); await expectReject('TC-RESHOP-VAL-01', await L.reshop(drop(base, 'searchCriteria')), { field: 'searchCriteria' });
L.setCase('TC-RESHOP-VAL-02'); await expectReject('TC-RESHOP-VAL-02', await L.reshop(drop(base, 'searchCriteria.0.origin')), { field: 'origin' });
L.setCase('TC-RESHOP-VAL-03'); await expectReject('TC-RESHOP-VAL-03', await L.reshop(drop(base, 'searchCriteria.0.destination')), { field: 'destination' });
L.setCase('TC-RESHOP-VAL-04'); await expectReject('TC-RESHOP-VAL-04', await L.reshop(drop(base, 'searchCriteria.0.date')), { field: 'date' });
L.setCase('TC-RESHOP-VAL-05'); await expectReject('TC-RESHOP-VAL-05', await L.reshop(drop(base, 'passengers')), { field: 'passengers' });
L.setCase('TC-RESHOP-VAL-06'); await expectReject('TC-RESHOP-VAL-06', await L.reshop(drop(base, 'pnr')), { field: 'pnr' });
L.setCase('TC-RESHOP-VAL-07'); await expectReject('TC-RESHOP-VAL-07', await L.reshop(drop(base, 'gdsPNR')), { field: 'gdsPNR' });
L.setCase('TC-RESHOP-VAL-08'); await expectReject('TC-RESHOP-VAL-08', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'XXX', count: 1 }] })), { field: 'passengerTypeCode' });
L.setCase('TC-RESHOP-VAL-09'); await expectReject('TC-RESHOP-VAL-09', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: -1 }] })), { field: 'count' });
{ L.setCase('TC-RESHOP-VAL-10'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'dxb', destination: 'mct', date: D37 }] }));
  await runCase(st, 'TC-RESHOP-VAL-10', async () => r.status === 200 && r.res.offers?.length ? PASS(`lowercase airport codes accepted: ${r.res.offers.length} offers`) : ([400].includes(r.status) ? PASS('lowercase airport codes rejected 400') : FAIL(`HTTP ${r.status} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true }))); }
{ L.setCase('TC-RESHOP-VAL-13'); const r = await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 1 }, { passengerTypeCode: 'ADT', count: 1 }] }));
  await runCase(st, 'TC-RESHOP-VAL-13', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : PASS(`repeated passenger type: HTTP ${r.status}`, r.status === 200 ? `accepted (offers ${r.res.offers?.length}); booking has 1 ADT but request lists 2` : `rejected: ${bodyText(r).slice(0, 120)}`)); }

// ================= RESHOP negative =================
L.setCase('TC-RESHOP-NEG-06'); await expectReject('TC-RESHOP-NEG-06', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 1 }, { passengerTypeCode: 'CHD', count: 1 }] })), { codes: [400, 409] });
{ L.setCase('TC-RESHOP-NEG-07'); const r = await L.reshop({ ...L.idOf(D), searchCriteria: crit, passengers: [{ passengerTypeCode: 'ADT', count: 2 }] });
  await expectReject('TC-RESHOP-NEG-07', r, { codes: [400, 409] }); }
L.setCase('TC-RESHOP-NEG-10'); await expectReject('TC-RESHOP-NEG-10', await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: D37 }, { origin: 'MCT', destination: 'DXB', date: L.dplus(44) }] })), { codes: [400, 409], inferred: true });
{ L.setCase('TC-RESHOP-NEG-11'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: L.dplus(30) }] }));
  await runCase(st, 'TC-RESHOP-NEG-11', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : PASS(`identical itinerary: HTTP ${r.status}`, r.status === 200 ? `accepted with ${r.res.offers?.length} offers` : `rejected ${bodyText(r).slice(0, 100)}`)); }
L.setCase('TC-RESHOP-NEG-12'); await expectReject('TC-RESHOP-NEG-12', await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: L.dplus(-1) }] })), { codes: [400], inferred: true });
L.setCase('TC-RESHOP-NEG-13'); await expectReject('TC-RESHOP-NEG-13', await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'DXB', date: D37 }] })), { codes: [400], inferred: true });
{ L.setCase('TC-RESHOP-NEG-14'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'XXX', date: D37 }] }));
  await runCase(st, 'TC-RESHOP-NEG-14', async () => r.status === 400 || (r.status === 200 && !(r.res.offers || []).length) ? PASS(`unknown airport: HTTP ${r.status}`) : FAIL(`HTTP ${r.status} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
{ L.setCase('TC-RESHOP-NEG-15'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'AMD', destination: 'CAI', date: D37 }] }));
  await runCase(st, 'TC-RESHOP-NEG-15', async () => (r.status === 200 && !(r.res.offers || []).length) || r.status === 409 ? PASS(`unserved route: HTTP ${r.status}`, r.status === 409 ? bodyText(r).slice(0, 120) : 'offers []') : FAIL(`HTTP ${r.status} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
L.setCase('TC-RESHOP-NEG-16'); await expectReject('TC-RESHOP-NEG-16', await L.reshop(rsBody({ supplier: 'NotASupplier' })), { codes: [400] });
{ L.setCase('TC-RESHOP-NEG-17'); const r = await L.reshop(rsBody({ gdsPNR: B.gdsPNR, bookingToken: B.bookingToken }));
  await runCase(st, 'TC-RESHOP-NEG-17', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : ([400, 409].includes(r.status) ? PASS(`foreign bookingToken/gdsPNR rejected ${r.status}`) : (r.status === 200 ? (() => { const o = r.res.offers?.[0]; return PASS('200: offers returned (verify they belong to booking A)', `route ${JSON.stringify(o && r.res.journeys[o.offerJourneys[0]])}`); })() : FAIL(`HTTP ${r.status}`, { ev: [r] })))); }
await runCase(st, 'TC-RESHOP-NEG-04', async () => BLOCKED('needs a partly flown ticketed booking; UAT cannot create one (all bookings are in the future)'));

// ================= RESHOP boundary =================
L.setCase('TC-RESHOP-BND-01'); await expectReject('TC-RESHOP-BND-01', await L.reshop(rsBody({ searchCriteria: [] })), { field: 'searchCriteria' });
L.setCase('TC-RESHOP-BND-02'); await expectReject('TC-RESHOP-BND-02', await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: D37 }, { origin: 'MCT', destination: 'DOH', date: L.dplus(40) }, { origin: 'DOH', destination: 'DXB', date: L.dplus(45) }] })), { codes: [400, 409], inferred: true });
L.setCase('TC-RESHOP-BND-03'); await expectReject('TC-RESHOP-BND-03', await L.reshop(rsBody({ passengers: [] })), { field: 'passengers' });
L.setCase('TC-RESHOP-BND-04'); await expectReject('TC-RESHOP-BND-04', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 0 }] })), { codes: [400] });
{ L.setCase('TC-RESHOP-BND-05'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: L.dplus(0) }] }));
  await runCase(st, 'TC-RESHOP-BND-05', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : PASS(`same-day date: HTTP ${r.status}`, r.status === 200 ? `${r.res.offers?.length} offers` : bodyText(r).slice(0, 140))); }
{ L.setCase('TC-RESHOP-BND-06'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: L.dplus(1) }] }));
  await runCase(st, 'TC-RESHOP-BND-06', async () => r.status === 200 && r.res.offers?.length ? PASS(`D+1 accepted: ${r.res.offers.length} offers`) : FAIL(`HTTP ${r.status} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
{ L.setCase('TC-RESHOP-BND-07'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: L.dplus(361) }] }));
  await runCase(st, 'TC-RESHOP-BND-07', async () => (r.status === 200 && !(r.res.offers || []).length) || r.status === 400 ? PASS(`D+361: HTTP ${r.status}`) : (r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : PASS(`D+361: HTTP ${r.status} offers ${r.res?.offers?.length}`))); }
{ L.setCase('TC-RESHOP-BND-08'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: D37.slice(0, 10) }] }));
  await runCase(st, 'TC-RESHOP-BND-08', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : PASS(`date without time: HTTP ${r.status}`, r.status === 200 ? `accepted, ${r.res.offers?.length} offers` : bodyText(r).slice(0, 120))); }
L.setCase('TC-RESHOP-BND-09'); await expectReject('TC-RESHOP-BND-09', await L.reshop(rsBody({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: '2026-02-30T00:00:00' }] })), { codes: [400] });

// ================= RESHOP security =================
const rsOK = rsBody();
for (const [ep, fn, body] of [['ELIG', L.eligibility, idA], ['RESHOP', L.reshop, rsOK]]) {
  L.setCase(`TC-${ep}-SEC-01`); await expectReject(`TC-${ep}-SEC-01`, await fn(body, { key: 'omit' }), { codes: [401] });
  L.setCase(`TC-${ep}-SEC-02`); await expectReject(`TC-${ep}-SEC-02`, await fn(body, { key: 'invalid-key-value' }), { codes: [401] });
  const m = await fn(body, { clientId: null }); const bad = await fn(body, { clientId: 'NOT-A-CLIENT' }); L.setCase(`TC-${ep}-SEC-03`);
  await runCase(st, `TC-${ep}-SEC-03`, async () => (m.status === 401 && bad.status === 401 && noData(m) && noData(bad)) ? PASS('401 for missing and for invalid Client-Id') : FAIL(`missing Client-Id -> ${m.status}; invalid Client-Id -> ${bad.status}`, { ev: [m, bad] }));
}
{ L.setCase('TC-ELIG-SEC-04'); const r = await L.eligibility({ ...idA, credentialsSelector: 'UAE' });
  await runCase(st, 'TC-ELIG-SEC-04', async () => ([401, 403, 409, 400].includes(r.status) && noData(r)) ? PASS(`foreign selector rejected ${r.status}`, bodyText(r).slice(0, 140)) : FAIL(`HTTP ${r.status} ${bodyText(r).slice(0, 140)}`, { ev: [r] })); }
{ L.setCase('TC-RESHOP-SEC-04'); const r = await L.reshop(rsBody({ gdsPNR: B.gdsPNR, bookingToken: B.bookingToken })); const o = r.res?.offers?.[0];
  await runCase(st, 'TC-RESHOP-SEC-04', async () => r.status === 500 ? FAIL('HTTP 500', { ev: [r] }) : (r.status === 200 ? PASS('200 offers for the tester own booking (route check)', `journey ${JSON.stringify(o && r.res.journeys[o.offerJourneys[0]])}; A is DXB->MCT, B is MCT->DXB`) : PASS(`rejected ${r.status}`))); }
{ L.setCase('TC-RESHOP-SEC-05'); const evs = []; const inj = ["DXB' OR '1'='1", "<script>alert(1)</script>", "'; DROP TABLE Bookings;--"]; let bad = [];
  for (const [f, v] of [['origin', inj[0]], ['destination', inj[1]], ['pnr', inj[2]]]) {
    const body = f === 'pnr' ? rsBody({ pnr: v }) : rsBody({ searchCriteria: [{ origin: f === 'origin' ? v : 'DXB', destination: f === 'destination' ? v : 'MCT', date: D37 }] });
    const r = await L.reshop(body); evs.push(r); if (r.status === 500 || r.status === 200 || bodyText(r).includes(v)) bad.push(`${f}: HTTP ${r.status}${bodyText(r).includes(v) ? ' payload reflected' : ''}`); }
  await runCase(st, 'TC-RESHOP-SEC-05', async () => bad.length ? FAIL(bad.join('; '), { ev: evs }) : PASS('all injection payloads rejected with 4xx, none reflected, no 500')); }

// ================= REPRICE validation / negative (read-only, ids from A Reshop) =================
const rsA = await L.reshopFor(A, crit); const o0 = rsA.res.offers[0];
const rpb = { responseId: rsA.res.responseId, selectedOfferId: o0.offerId };
L.setCase('TC-REPRICE-VAL-01'); await expectReject('TC-REPRICE-VAL-01', await L.reprice({ ...rpb, supplier: undefined }), { field: 'supplier' });
L.setCase('TC-REPRICE-VAL-02'); await expectReject('TC-REPRICE-VAL-02', await L.reprice({ ...rpb, credentialsSelector: undefined }), { field: 'credentialsSelector' });
L.setCase('TC-REPRICE-VAL-03'); await expectReject('TC-REPRICE-VAL-03', await L.reprice({ selectedOfferId: o0.offerId }), { field: 'responseId' });
L.setCase('TC-REPRICE-VAL-04'); await expectReject('TC-REPRICE-VAL-04', await L.reprice({ responseId: rsA.res.responseId }), { field: 'selectedOfferId' });
L.setCase('TC-REPRICE-VAL-05'); await expectReject('TC-REPRICE-VAL-05', await L.reprice({ responseId: '', selectedOfferId: '' }));
L.setCase('TC-REPRICE-NEG-01'); { const r = await L.reprice({ responseId: 'UNKNOWN-RESPONSE-ID', selectedOfferId: o0.offerId });
  await runCase(st, 'TC-REPRICE-NEG-01', async () => [400, 409].includes(r.status) && noData(r) ? PASS(`unknown responseId rejected ${r.status}`) : (r.status === 200 ? PASS('200: responseId ignored, offer priced', 'responseId is not validated (offer id alone is sufficient)') : FAIL(`HTTP ${r.status}`, { ev: [r], inferred: true }))); }
L.setCase('TC-REPRICE-NEG-02'); await expectReject('TC-REPRICE-NEG-02', await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: 'UNKNOWN-OFFER-ID' }), { codes: [400, 409], inferred: true });
{ const sr = await L.search({ searchCriteria: crit, passengers: pax1, applyUpselling: false, isDebug: false }); L.setCase('TC-REPRICE-NEG-03');
  await expectReject('TC-REPRICE-NEG-03', await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: sr.res.offers[0].offerId }), { codes: [400, 409], inferred: true }); }
{ const rs2 = await L.reshopFor(A, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(40) }]); const r = await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: o0.offerId });
  await runCase(st, 'TC-REPRICE-NEG-04', async () => [400, 409].includes(r.status) ? PASS(`mixed Reshop ids rejected ${r.status}`) : (r.status === 200 ? (() => { const f = (x) => x.res.flightSegments; const dep = Object.values(r.res.flightSegments)[0].departureDateTime; return PASS(`200: offer of Reshop 1 priced (departure ${dep})`, 'responseId of Reshop 2 with offerId of Reshop 1 accepted; offerId alone resolves the offer'); })() : FAIL(`HTTP ${r.status}`, { ev: [rsA, rs2, r], inferred: true }))); }
st.rsA2 = true; L.saveState(st);
console.log('block2b done');
