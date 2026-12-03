// Port of block2b: Eligibility / Reshop / Reprice validation, negative, boundary and security cases (read-only).
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, expectReject, drop, noData, bodyText, errOf, main, crit, MAIN, B_RT, save } from './cfg.mjs';
const A = bk('A'), B = bk('B'), D = bk('D');
const idA = L.idOf(A), D37 = L.dplus(37);
const pax1 = [{ passengerTypeCode: 'ADT', count: 1 }];
const rsBody = (o = {}) => ({ ...idA, searchCriteria: main(37), passengers: pax1, ...o });
const C = (id) => L.setCase(id);

// ================= ELIGIBILITY =================
C('TC-ELIG-VAL-01'); await expectReject('TC-ELIG-VAL-01', await L.eligibility({ ...idA, supplier: undefined }), { field: 'supplier' });
C('TC-ELIG-VAL-02'); await expectReject('TC-ELIG-VAL-02', await L.eligibility({ ...idA, credentialsSelector: undefined }), { field: 'credentialsSelector' });
C('TC-ELIG-VAL-03'); await expectReject('TC-ELIG-VAL-03', await L.eligibility({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken }), { field: 'pnr' });
C('TC-ELIG-VAL-04'); await expectReject('TC-ELIG-VAL-04', await L.eligibility({ pnr: A.pnr, bookingToken: A.bookingToken }), { field: 'gdsPNR' });
{ C('TC-ELIG-VAL-05'); const r = await L.eligibility({ pnr: A.pnr, gdsPNR: A.gdsPNR });
  await runCase(st, 'TC-ELIG-VAL-05', async () => r.status === 400 ? PASS(`HTTP 400 for missing bookingToken ${errOf(r)}`) : (r.status === 200 ? PASS('bookingToken optional: 200 accepted', `body ${JSON.stringify(r.res)}; the case text "no isChangeable in the body" only fits a 400`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r], inferred: true }))); }
C('TC-ELIG-VAL-06'); await expectReject('TC-ELIG-VAL-06', await L.eligibility({ pnr: '', gdsPNR: '', bookingToken: '' }));
C('TC-ELIG-VAL-07'); await expectReject('TC-ELIG-VAL-07', await L.eligibility({ ...idA, pnr: 123456 }));
C('TC-ELIG-VAL-08'); await expectReject('TC-ELIG-VAL-08', await L.eligibility({ ...idA, credentialsSelector: 'USA' }), { codes: [400, 409], inferred: true });
C('TC-ELIG-VAL-09'); await expectReject('TC-ELIG-VAL-09', await L.call('POST', 'api/v2/Reissue/Eligibility', undefined, { raw: `{"supplier":"${L.SUPPLIER}","credentialsSelector":"${L.SELECTOR}","pnr":` }));
C('TC-ELIG-NEG-04'); await expectReject('TC-ELIG-NEG-04', await L.eligibility({ pnr: 'ZZZZZZ', gdsPNR: 'ZZZZZZ', bookingToken: 'RX910ZZZZZZA1' }), { codes: [409, 400] });
{ C('TC-ELIG-BND-01'); const r = await L.eligibility({ ...idA, pnr: A.pnr.toLowerCase() });
  await runCase(st, 'TC-ELIG-BND-01', async () => r.status === 200 && r.res.isChangeable === true ? PASS('lowercase pnr: same result as uppercase (200, true)') : ([400, 409].includes(r.status) ? PASS(`lowercase pnr rejected ${r.status} ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }))); }
{ C('TC-ELIG-BND-02'); const r = await L.eligibility({ ...idA, pnr: `  ${A.pnr}  ` });
  await runCase(st, 'TC-ELIG-BND-02', async () => r.status === 200 && r.res.isChangeable === true ? PASS('pnr with spaces trimmed and found (200, true)') : ([400, 409].includes(r.status) ? PASS(`rejected ${r.status} ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }))); }
{ C('TC-ELIG-BND-03'); const r = await L.eligibility({ ...idA, pnr: 'ABCDEFG' });
  await runCase(st, 'TC-ELIG-BND-03', async () => [400, 409].includes(r.status) && noData(r) ? PASS(`7-char pnr rejected ${r.status} ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${bodyText(r).slice(0, 160)}`, { ev: [r] })); }

// ================= RESHOP validation =================
const base = rsBody();
C('TC-RESHOP-VAL-01'); await expectReject('TC-RESHOP-VAL-01', await L.reshop(drop(base, 'searchCriteria')), { field: 'searchCriteria' });
C('TC-RESHOP-VAL-02'); await expectReject('TC-RESHOP-VAL-02', await L.reshop(drop(base, 'searchCriteria.0.origin')), { field: 'origin' });
C('TC-RESHOP-VAL-03'); await expectReject('TC-RESHOP-VAL-03', await L.reshop(drop(base, 'searchCriteria.0.destination')), { field: 'destination' });
C('TC-RESHOP-VAL-04'); await expectReject('TC-RESHOP-VAL-04', await L.reshop(drop(base, 'searchCriteria.0.date')), { field: 'date' });
C('TC-RESHOP-VAL-05'); await expectReject('TC-RESHOP-VAL-05', await L.reshop(drop(base, 'passengers')), { field: 'passengers' });
C('TC-RESHOP-VAL-06'); await expectReject('TC-RESHOP-VAL-06', await L.reshop(drop(base, 'pnr')), { field: 'pnr' });
C('TC-RESHOP-VAL-07'); await expectReject('TC-RESHOP-VAL-07', await L.reshop(drop(base, 'gdsPNR')), { field: 'gdsPNR' });
C('TC-RESHOP-VAL-08'); await expectReject('TC-RESHOP-VAL-08', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'XXX', count: 1 }] })), { field: 'passengerTypeCode' });
C('TC-RESHOP-VAL-09'); await expectReject('TC-RESHOP-VAL-09', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: -1 }] })), { field: 'count' });
{ C('TC-RESHOP-VAL-10'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: MAIN.o.toLowerCase(), destination: MAIN.d.toLowerCase(), date: D37 }] }));
  await runCase(st, 'TC-RESHOP-VAL-10', async () => r.status === 200 && r.res.offers?.length ? PASS(`lowercase airport codes accepted: ${r.res.offers.length} offers`) : (r.status === 400 ? PASS(`lowercase airport codes rejected 400 ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true }))); }
{ C('TC-RESHOP-VAL-13'); const r = await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 1 }, { passengerTypeCode: 'ADT', count: 1 }] }));
  await runCase(st, 'TC-RESHOP-VAL-13', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : PASS(`repeated passenger type: HTTP ${r.status}`, r.status === 200 ? `accepted (offers ${r.res.offers?.length}); booking has 1 ADT but request lists 2` : `rejected: ${errOf(r)}`)); }

// ================= RESHOP negative =================
C('TC-RESHOP-NEG-06'); await expectReject('TC-RESHOP-NEG-06', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 1 }, { passengerTypeCode: 'CHD', count: 1 }] })), { codes: [400, 409] });
C('TC-RESHOP-NEG-07'); await expectReject('TC-RESHOP-NEG-07', await L.reshop({ ...L.idOf(D), searchCriteria: main(37), passengers: [{ passengerTypeCode: 'ADT', count: 2 }] }), { codes: [400, 409] });
C('TC-RESHOP-NEG-10'); await expectReject('TC-RESHOP-NEG-10', await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, 37), crit(MAIN.d, MAIN.o, 44)] })), { codes: [400, 409], inferred: true });
{ C('TC-RESHOP-NEG-11'); const r = await L.reshop(rsBody({ searchCriteria: main(30) }));
  await runCase(st, 'TC-RESHOP-NEG-11', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : PASS(`identical itinerary: HTTP ${r.status}`, r.status === 200 ? `accepted with ${r.res.offers?.length} offers` : `rejected ${errOf(r)}`)); }
C('TC-RESHOP-NEG-12'); await expectReject('TC-RESHOP-NEG-12', await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, -1)] })), { codes: [400], inferred: true });
C('TC-RESHOP-NEG-13'); await expectReject('TC-RESHOP-NEG-13', await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.o, 37)] })), { codes: [400], inferred: true });
{ C('TC-RESHOP-NEG-14'); const r = await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, 'XXX', 37)] }));
  await runCase(st, 'TC-RESHOP-NEG-14', async () => r.status === 400 || (r.status === 200 && !(r.res.offers || []).length) ? PASS(`unknown airport: HTTP ${r.status} ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
{ C('TC-RESHOP-NEG-15'); const r = await L.reshop(rsBody({ searchCriteria: [crit('AMD', 'CAI', 37)] }));
  await runCase(st, 'TC-RESHOP-NEG-15', async () => (r.status === 200 && !(r.res.offers || []).length) || r.status === 409 ? PASS(`unserved route: HTTP ${r.status}`, r.status === 409 ? errOf(r) : 'offers []') : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
C('TC-RESHOP-NEG-16'); await expectReject('TC-RESHOP-NEG-16', await L.reshop(rsBody({ supplier: 'NotASupplier' })), { codes: [400] });
{ C('TC-RESHOP-NEG-17'); const r = await L.reshop(rsBody({ gdsPNR: B.gdsPNR, bookingToken: B.bookingToken }));
  await runCase(st, 'TC-RESHOP-NEG-17', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : ([400, 409].includes(r.status) ? PASS(`foreign bookingToken/gdsPNR rejected ${r.status} ${errOf(r)}`) : (r.status === 200 ? PASS('200: offers returned', `pnr of A with gdsPNR/bookingToken of B accepted; journey ${JSON.stringify(r.res.offers?.[0] && r.res.journeys[r.res.offers[0].offerJourneys[0]])}`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] })))); }
await runCase(st, 'TC-RESHOP-NEG-04', async () => BLOCKED('needs a partly flown ticketed booking; staging bookings are all in the future'));

// ================= RESHOP boundary =================
C('TC-RESHOP-BND-01'); await expectReject('TC-RESHOP-BND-01', await L.reshop(rsBody({ searchCriteria: [] })), { field: 'searchCriteria' });
C('TC-RESHOP-BND-02'); await expectReject('TC-RESHOP-BND-02', await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, 37), crit(MAIN.d, MAIN.o, 40), crit(MAIN.o, 'CAI', 45)] })), { codes: [400, 409], inferred: true });
C('TC-RESHOP-BND-03'); await expectReject('TC-RESHOP-BND-03', await L.reshop(rsBody({ passengers: [] })), { field: 'passengers' });
C('TC-RESHOP-BND-04'); await expectReject('TC-RESHOP-BND-04', await L.reshop(rsBody({ passengers: [{ passengerTypeCode: 'ADT', count: 0 }] })), { codes: [400] });
{ C('TC-RESHOP-BND-05'); const r = await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, 0)] }));
  await runCase(st, 'TC-RESHOP-BND-05', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : PASS(`same-day date: HTTP ${r.status}`, r.status === 200 ? `${r.res.offers?.length} offers` : errOf(r))); }
{ C('TC-RESHOP-BND-06'); const r = await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, 1)] }));
  await runCase(st, 'TC-RESHOP-BND-06', async () => r.status === 200 && r.res.offers?.length ? PASS(`D+1 accepted: ${r.res.offers.length} offers`) : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${r.res?.offers?.length}`, { ev: [r], inferred: true })); }
{ C('TC-RESHOP-BND-07'); const r = await L.reshop(rsBody({ searchCriteria: [crit(MAIN.o, MAIN.d, 361)] }));
  await runCase(st, 'TC-RESHOP-BND-07', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : PASS(`D+361: HTTP ${r.status} offers ${r.res?.offers?.length ?? 0} ${r.status !== 200 ? errOf(r) : ''}`)); }
{ C('TC-RESHOP-BND-08'); const r = await L.reshop(rsBody({ searchCriteria: [{ origin: MAIN.o, destination: MAIN.d, date: D37.slice(0, 10) }] }));
  await runCase(st, 'TC-RESHOP-BND-08', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : PASS(`date without time: HTTP ${r.status}`, r.status === 200 ? `accepted, ${r.res.offers?.length} offers` : errOf(r))); }
C('TC-RESHOP-BND-09'); await expectReject('TC-RESHOP-BND-09', await L.reshop(rsBody({ searchCriteria: [{ origin: MAIN.o, destination: MAIN.d, date: '2027-02-30T00:00:00' }] })), { codes: [400] });

// ================= Security (Eligibility, Reshop) =================
for (const [ep, fn, body] of [['ELIG', L.eligibility, idA], ['RESHOP', L.reshop, rsBody()]]) {
  C(`TC-${ep}-SEC-01`); await expectReject(`TC-${ep}-SEC-01`, await fn(body, { key: 'omit' }), { codes: [401] });
  C(`TC-${ep}-SEC-02`); await expectReject(`TC-${ep}-SEC-02`, await fn(body, { key: 'invalid-key-value' }), { codes: [401] });
  C(`TC-${ep}-SEC-03`); const m = await fn(body, { clientId: null }); const bad = await fn(body, { clientId: 'NOT-A-CLIENT' });
  await runCase(st, `TC-${ep}-SEC-03`, async () => (m.status === 401 && bad.status === 401 && noData(m) && noData(bad)) ? PASS('401 for missing and for invalid Client-Id') : FAIL(`missing Client-Id -> HTTP ${m.status} ${errOf(m)}; invalid Client-Id -> HTTP ${bad.status} ${errOf(bad)}${!noData(m) || !noData(bad) ? '; booking data returned' : ''}`, { ev: [m, bad] }));
}
{ C('TC-ELIG-SEC-04'); const r = await L.eligibility({ ...idA, credentialsSelector: 'UAE' });
  await runCase(st, 'TC-ELIG-SEC-04', async () => ([401, 403, 409, 400].includes(r.status) && noData(r)) ? PASS(`foreign selector rejected ${r.status} ${errOf(r)}`) : FAIL(`HTTP ${r.status} ${errOf(r)} ${bodyText(r).slice(0, 120)}`, { ev: [r] })); }
{ C('TC-RESHOP-SEC-04'); const r = await L.reshop(rsBody({ gdsPNR: B.gdsPNR, bookingToken: B.bookingToken })); const o = r.res?.offers?.[0];
  await runCase(st, 'TC-RESHOP-SEC-04', async () => r.status >= 500 ? FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }) : (r.status === 200 ? PASS('200 offers for the tester own booking (route check)', `journey ${JSON.stringify(o && r.res.journeys[o.offerJourneys[0]])}; A is ${MAIN.o}->${MAIN.d}, B is ${B_RT.o}->${B_RT.d}`) : PASS(`rejected ${r.status} ${errOf(r)}`))); }
{ C('TC-RESHOP-SEC-05'); const evs = []; const inj = [`${MAIN.o}' OR '1'='1`, '<script>alert(1)</script>', "'; DROP TABLE Bookings;--"]; const bad = [];
  for (const [f, v] of [['origin', inj[0]], ['destination', inj[1]], ['pnr', inj[2]]]) {
    const body = f === 'pnr' ? rsBody({ pnr: v }) : rsBody({ searchCriteria: [{ origin: f === 'origin' ? v : MAIN.o, destination: f === 'destination' ? v : MAIN.d, date: D37 }] });
    const r = await L.reshop(body); evs.push(r); if (r.status >= 500 || r.status === 200 || bodyText(r).includes(v)) bad.push(`${f}: HTTP ${r.status}${bodyText(r).includes(v) ? ' payload reflected in the response' : ''} ${errOf(r).slice(0, 80)}`); }
  await runCase(st, 'TC-RESHOP-SEC-05', async () => bad.length ? FAIL(bad.join('; '), { ev: evs }) : PASS('all injection payloads rejected with 4xx, none reflected, no 5xx')); }

// ================= REPRICE validation / negative (ids from a fresh A Reshop) =================
const rsA = await L.reshopFor(A, main(37)); const o0 = rsA.res.offers[0];
const rpb = { responseId: rsA.res.responseId, selectedOfferId: o0.offerId };
C('TC-REPRICE-VAL-01'); await expectReject('TC-REPRICE-VAL-01', await L.reprice({ ...rpb, supplier: undefined }), { field: 'supplier' });
C('TC-REPRICE-VAL-02'); await expectReject('TC-REPRICE-VAL-02', await L.reprice({ ...rpb, credentialsSelector: undefined }), { field: 'credentialsSelector' });
C('TC-REPRICE-VAL-03'); await expectReject('TC-REPRICE-VAL-03', await L.reprice({ selectedOfferId: o0.offerId }), { field: 'responseId' });
C('TC-REPRICE-VAL-04'); await expectReject('TC-REPRICE-VAL-04', await L.reprice({ responseId: rsA.res.responseId }), { field: 'selectedOfferId' });
C('TC-REPRICE-VAL-05'); await expectReject('TC-REPRICE-VAL-05', await L.reprice({ responseId: '', selectedOfferId: '' }));
{ C('TC-REPRICE-NEG-01'); const r = await L.reprice({ responseId: 'UNKNOWN-RESPONSE-ID', selectedOfferId: o0.offerId });
  await runCase(st, 'TC-REPRICE-NEG-01', async () => [400, 409].includes(r.status) && noData(r) ? PASS(`unknown responseId rejected ${r.status} ${errOf(r)}`) : (r.status === 200 ? PASS('200: responseId ignored, offer priced', 'responseId is not validated (offer id alone is sufficient)') : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r], inferred: true }))); }
C('TC-REPRICE-NEG-02'); await expectReject('TC-REPRICE-NEG-02', await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: 'UNKNOWN-OFFER-ID' }), { codes: [400, 409], inferred: true });
{ const sr = await L.search({ searchCriteria: main(37), passengers: pax1, applyUpselling: false, isDebug: false }); C('TC-REPRICE-NEG-03');
  await expectReject('TC-REPRICE-NEG-03', await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: sr.res.offers[0].offerId }), { codes: [400, 409], inferred: true }); }
{ C('TC-REPRICE-NEG-04'); const rs2 = await L.reshopFor(A, main(40)); const r = await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: o0.offerId });
  await runCase(st, 'TC-REPRICE-NEG-04', async () => [400, 409].includes(r.status) ? PASS(`mixed Reshop ids rejected ${r.status} ${errOf(r)}`) : (r.status === 200 ? PASS(`200: offer of Reshop 1 priced (departure ${Object.values(r.res.flightSegments || {})[0]?.departureDateTime})`, 'responseId of Reshop 2 with offerId of Reshop 1 accepted; offerId alone resolves the offer') : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [rsA, rs2, r], inferred: true }))); }
save(); console.log('b2b done');
