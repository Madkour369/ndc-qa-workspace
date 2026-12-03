// Port of block2c (+ block3a POS-04 route sweep): Exchange validation on B, multi-passenger and cabin Reshops, route changes.
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, expectReject, noData, errOf, amt, cur, isCab, cabinOf, famOf, route, mpIssues, main, crit, MAIN, B_RT, ALT_DEST, ECO, BUS, tk, retr, save, note } from './cfg.mjs';
const A = bk('A'), B = bk('B'), C = bk('C'), G = bk('G'), H = bk('H');
const SC = (id) => L.setCase(id);

// ---------- B: Reshop -> Reprice (ids for Exchange validations; nothing is committed unless the API wrongly accepts) ----------
SC('SHARED-B');
const rsB1 = await L.reshopFor(B, [crit(B_RT.o, B_RT.d, 37)]);
const oB = (rsB1.res.offers || []).find(o => isCab(o, ECO)) || rsB1.res.offers[0];
const rpB1 = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId });
console.log('B reshop', rsB1.status, rsB1.res.offers?.length, 'reprice', rpB1.status);
const ids = { responseId: rpB1.res.responseId, selectedOfferId: rpB1.res.selectedOffer.offerId };
st.bState = { exchangedEarly: false };
const watch = (r) => { if (r.status === 200) { st.bState.exchangedEarly = true; note('B', `UNEXPECTED Exchange 200 during validation (${r.correlationId})`); console.log('!!! unexpected Exchange 200 on B'); } return r; };
for (const [n, body, field] of [[1, { ...ids, supplier: undefined }, 'supplier'], [2, { ...ids, credentialsSelector: undefined }, 'credentialsSelector'], [3, { selectedOfferId: ids.selectedOfferId }, 'responseId'], [4, { responseId: ids.responseId }, 'selectedOfferId']]) { SC(`TC-EXCHANGE-VAL-0${n}`); await expectReject(`TC-EXCHANGE-VAL-0${n}`, watch(await L.exchange(body)), { field }); }
SC('TC-EXCHANGE-VAL-05'); await expectReject('TC-EXCHANGE-VAL-05', watch(await L.exchange({ responseId: '', selectedOfferId: '' })));
SC('TC-EXCHANGE-VAL-06'); await expectReject('TC-EXCHANGE-VAL-06', watch(await L.exchange({ ...ids, credentialsSelector: 'UAE' })), { codes: [400, 409] });
{ SC('TC-EXCHANGE-SEC-01'); const r = watch(await L.exchange(ids, { key: 'omit' })); const rt = await retr(B);
  await runCase(st, 'TC-EXCHANGE-SEC-01', async () => r.status === 401 && noData(r) && tk(rt).every(t => t.ticketStatus === 'Booked') ? PASS('401; follow-up Retrieve shows original tickets unchanged') : FAIL(`Exchange HTTP ${r.status} ${errOf(r)}; retrieve ticket statuses ${JSON.stringify(tk(rt).map(t => t.ticketStatus))}`, { ev: [r, rt] })); }
SC('TC-EXCHANGE-SEC-02'); await expectReject('TC-EXCHANGE-SEC-02', watch(await L.exchange(ids, { key: 'invalid-key-value' })), { codes: [401] });
{ SC('TC-EXCHANGE-SEC-03'); const m = watch(await L.exchange(ids, { clientId: null })); const bad = watch(await L.exchange(ids, { clientId: 'NOT-A-CLIENT' }));
  await runCase(st, 'TC-EXCHANGE-SEC-03', async () => m.status === 401 && bad.status === 401 ? PASS('401 for missing and invalid Client-Id') : FAIL(`missing -> ${m.status} ${errOf(m)}, invalid -> ${bad.status} ${errOf(bad)}`, { ev: [m, bad] })); }
{ const rpb = { responseId: rsB1.res.responseId, selectedOfferId: oB.offerId };
  SC('TC-REPRICE-SEC-01'); await expectReject('TC-REPRICE-SEC-01', await L.reprice(rpb, { key: 'omit' }), { codes: [401] });
  SC('TC-REPRICE-SEC-02'); await expectReject('TC-REPRICE-SEC-02', await L.reprice(rpb, { key: 'invalid-key-value' }), { codes: [401] });
  SC('TC-REPRICE-SEC-03'); const m = await L.reprice(rpb, { clientId: null }); const bad = await L.reprice(rpb, { clientId: 'NOT-A-CLIENT' });
  await runCase(st, 'TC-REPRICE-SEC-03', async () => m.status === 401 && bad.status === 401 ? PASS('401 for missing and invalid Client-Id') : FAIL(`missing -> ${m.status} ${errOf(m)}, invalid -> ${bad.status} ${errOf(bad)}`, { ev: [m, bad] })); }
SC('TC-EXCHANGE-SEC-04'); await expectReject('TC-EXCHANGE-SEC-04', watch(await L.exchange({ ...ids, credentialsSelector: 'UAE' })), { codes: [400, 409] });
SC('TC-EXCHANGE-NEG-03'); await expectReject('TC-EXCHANGE-NEG-03', watch(await L.exchange({ responseId: 'UNKNOWN-RESPONSE-ID', selectedOfferId: 'UNKNOWN-OFFER-ID' })), { codes: [400, 409], inferred: true });
SC('TC-EXCHANGE-NEG-01'); await expectReject('TC-EXCHANGE-NEG-01', watch(await L.exchange({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId })), { codes: [400, 409], inferred: true });
{ SC('TC-REISSUE-NEG-01');
  const e = await L.eligibility({ ...L.idOf(A), supplier: undefined }); const s = await L.reshop({ ...L.idOf(A), supplier: undefined, searchCriteria: main(37), passengers: [{ passengerTypeCode: 'ADT', count: 1 }] });
  const p = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId, supplier: undefined }); const x = watch(await L.exchange({ ...ids, supplier: undefined }));
  const shape = (r) => `${r.status}:${Object.keys(r.res || {}).join(',')}`; const shapes = [e, s, p, x].map(shape);
  await runCase(st, 'TC-REISSUE-NEG-01', async () => new Set(shapes).size === 1 ? PASS(`same status and envelope keys on all four endpoints (${shapes[0]})`) : FAIL(`envelopes differ: ${shapes.map((v, i) => ['Eligibility', 'Reshop', 'Reprice', 'Exchange'][i] + '=' + v).join(' | ')}`, { ev: [e, s, p, x], inferred: true })); }
{ SC('TC-REISSUE-REG-05'); const rs = []; for (const rt of ['api/Reissue/Eligibility', 'api/v1/Reissue/Eligibility', 'api/FlightBooking/Reissue']) rs.push(await L.call('POST', rt, { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, pnr: A.pnr, gdsPNR: A.gdsPNR }));
  await runCase(st, 'TC-REISSUE-REG-05', async () => rs.every(r => r.status === 404) ? PASS('V1-style reissue routes return 404') : FAIL(rs.map(r => `${r.route}->${r.status}`).join(', '), { ev: [rs.find(r => r.status !== 404)] })); }
st.bIds = { ...ids, rsB1: rsB1.res.responseId, oB: oB.offerId }; save();

// ---------- Multi-passenger / cabin Reshops (read-only) ----------
const mix = async (key, id) => { const b = bk(key); const r = await L.reshopFor(b, main(37)); SC(id); const offers = r.res?.offers || [];
  const types = Object.entries(b.pax).filter(([, c]) => c).map(([t, c]) => `${t}${c}`);
  await runCase(st, id, async () => { if (r.status !== 200 || !r.res.responseId || !offers.length) return FAIL(`HTTP ${r.status} ${errOf(r)} offers ${offers.length}`, { ev: [r] });
    const bad = offers.filter(o => { const pf = o.modifyPrice?.passengerFareBreakdown || []; return !Object.entries(b.pax).filter(([, c]) => c).every(([t, c]) => pf.find(x => x.passengerTypeCode === t && x.passengerQuantity === c)); });
    return bad.length ? FAIL(`${bad.length}/${offers.length} offers do not price every passenger type/count (${types.join('+')}); e.g. ${JSON.stringify((bad[0].modifyPrice?.passengerFareBreakdown || []).map(x => [x.passengerTypeCode, x.passengerQuantity]))}`, { ev: [r] }) : PASS(`${offers.length} offers priced for ${types.join('+')}`); }); return r; };
const rC = await mix('C', 'TC-RESHOP-POS-08'); await mix('D', 'TC-RESHOP-POS-06'); await mix('E', 'TC-RESHOP-POS-07'); await mix('F', 'TC-RESHOP-POS-09');
{ SC('TC-ELIG-POS-03'); const r = await L.eligibility(L.idOf(C)); await runCase(st, 'TC-ELIG-POS-03', async () => r.status === 200 && r.res.isChangeable === true ? PASS('ADT+CHD+INF: 200, isChangeable=true') : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] })); }
await runCase(st, 'TC-RESHOP-BIZ-12', async () => { const offers = rC.res?.offers || []; const bad = []; const tbl = {};
  offers.forEach((o, i) => { const pf = o.modifyPrice.passengerFareBreakdown || []; const ts = pf.map(x => x.passengerTypeCode).sort().join(','); if (ts !== 'ADT,CHD,INF') bad.push(`o${i} types ${ts}`); const ii = mpIssues(o); if (ii.length) bad.push(`o${i} ${cabinOf(o)}/${famOf(rC.res, o)}: ${ii.join('; ')}`); for (const x of pf) if (!cur(x.penalty) || !cur(x.paxTotalAmount)) bad.push(`o${i} ${x.passengerTypeCode} missing currency`); });
  for (const x of offers[0]?.modifyPrice?.passengerFareBreakdown || []) tbl[x.passengerTypeCode] = amt(x.penalty);
  return bad.length ? FAIL(`${bad.length} problems on the ADT+CHD+INF Reshop: ${bad.slice(0, 3).join(' | ')}`, { ev: [rC] }) : PASS(`ADT/CHD/INF entries reconcile on all ${offers.length} offers; penalties ${JSON.stringify(tbl)}`, `CHD/INF penalty relative to ADT: ${JSON.stringify(tbl)}`); });
{ const rG = await L.reshopFor(G, main(37)); SC('TC-RESHOP-BND-12'); const offers = rG.res?.offers || []; const up = offers.find(o => isCab(o, BUS));
  await runCase(st, 'TC-RESHOP-BND-12', async () => { if (rG.status !== 200 || !offers.length) return FAIL(`HTTP ${rG.status} ${errOf(rG)}`, { ev: [rG] }); const bad = [];
    for (const o of [offers[0], up].filter(Boolean)) { const q = Object.fromEntries(o.modifyPrice.passengerFareBreakdown.map(x => [x.passengerTypeCode, x.passengerQuantity])); if (q.ADT !== 5 || q.CHD !== 2 || q.INF !== 2) bad.push(`qty ${JSON.stringify(q)}`); const ii = mpIssues(o); if (ii.length) bad.push(`${cabinOf(o)}: ${ii.join('; ')}`); }
    return bad.length ? FAIL(bad.join(' | '), { ev: [rG] }) : PASS(`9 pax: qty 5/2/2; first offer${up ? ' and Business offer' : ''} reconcile`); }); }
{ const rH = await L.reshopFor(H, main(37)); SC('TC-RESHOP-BIZ-03'); const offers = rH.res?.offers || []; const eco = offers.filter(o => isCab(o, ECO));
  await runCase(st, 'TC-RESHOP-BIZ-03', async () => eco.length ? PASS(`Business booking reshopped: ${eco.length} Economy offers (downgrade available)`, `Economy offer modifyPrice totalPayable ${amt(eco[0].modifyPrice.totalPayable)} baseDifference ${amt(eco[0].modifyPrice.baseDifference)}`) : FAIL(`no Economy offer for the Business booking (offers ${offers.length}: cabins ${[...new Set(offers.map(cabinOf))]})`, { ev: [rH], inferred: true }));
  await runCase(st, 'TC-REISSUE-BIZ-07', async () => { const neg = offers.filter(o => ['totalPayable', 'penalty', 'totalPayableWithoutPenalty'].some(k => amt(o.modifyPrice[k]) < 0)); const e0 = eco[0]; if (!e0) return BLOCKED('no downgrade offer'); const m = e0.modifyPrice;
    return neg.length ? FAIL(`negative amounts on ${neg.length} offers: ${JSON.stringify(neg[0].modifyPrice).slice(0, 220)}`, { ev: [rH] }) : PASS('downgrade: no negative total charged', `downgrade offer: baseDifference ${amt(m.baseDifference)}, taxDifference ${amt(m.taxDifference)}, penalty ${amt(m.penalty)}, totalPayable ${amt(m.totalPayable)}; new fare ${amt(e0.priceDetails.totalAmount)}; residual value not exposed in any field`); }); }

// ---------- Route / date changes (Reshop only) ----------
const tryRoutes = async (b, list, k = 37) => { for (const [o, d] of list) { const r = await L.reshopFor(b, [crit(o, d, k)]); if (r.status === 200 && r.res.offers?.length) return { r, o, d }; } return null; };
{ const r = await L.reshopFor(B, [crit(B_RT.o, ALT_DEST, 37)]); SC('TC-RESHOP-POS-02'); const offers = r.res?.offers || [];
  await runCase(st, 'TC-RESHOP-POS-02', async () => { const bad = offers.filter(o => route(r.res, o).some(x => x.destination !== ALT_DEST)); return r.status === 200 && offers.length && !bad.length ? PASS(`destination change ${B_RT.o}->${B_RT.d} to ${B_RT.o}->${ALT_DEST}: ${offers.length} offers, all arrive ${ALT_DEST}`) : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${offers.length}, ${bad.length} not arriving ${ALT_DEST}`, { ev: [r], inferred: true }); }); }
{ SC('TC-RESHOP-POS-03'); const f = await tryRoutes(A, [['DMM', MAIN.d], ['CAI', MAIN.d], ['DXB', MAIN.d]]);
  await runCase(st, 'TC-RESHOP-POS-03', async () => { if (!f) return FAIL(`no origin-change route returned offers (tried DMM/CAI/DXB -> ${MAIN.d})`, { inferred: true }); const bad = f.r.res.offers.filter(o => route(f.r.res, o).some(x => x.origin !== f.o)); return bad.length ? FAIL(`${bad.length} offers not departing ${f.o}`, { ev: [f.r], inferred: true }) : PASS(`origin change ${MAIN.o}->${MAIN.d} to ${f.o}->${f.d}: ${f.r.res.offers.length} offers`); }); }
{ SC('TC-RESHOP-POS-04'); const f = await tryRoutes(A, [[MAIN.d, MAIN.o], ['DMM', 'CAI'], ['CAI', 'RUH'], ['DXB', 'RUH']]);
  await runCase(st, 'TC-RESHOP-POS-04', async () => f ? PASS(`origin+destination change ${MAIN.o}->${MAIN.d} to ${f.o}->${f.d}: ${f.r.res.offers.length} offers`) : FAIL('no origin+destination change route returned offers', { inferred: true })); }
{ const r = await L.reshopFor(B, [crit(B_RT.o, MAIN.d, 40)]); SC('TC-RESHOP-POS-10'); const offers = r.res?.offers || [];
  await runCase(st, 'TC-RESHOP-POS-10', async () => { const bad = offers.filter(o => route(r.res, o).some(x => x.destination !== MAIN.d || !String(x.dep).startsWith(L.dplus(40).slice(0, 10)))); return r.status === 200 && offers.length && !bad.length ? PASS(`date+destination change: ${offers.length} offers ${B_RT.o}->${MAIN.d} on D+40`) : FAIL(`HTTP ${r.status} ${errOf(r)} offers ${offers.length} bad ${bad.length}`, { ev: [r], inferred: true }); }); }
{ const r = await L.reshopFor(A, main(37)); const fam = {}; for (const o of r.res.offers) { const n = `${cabinOf(o)}/${famOf(r.res, o)}`; (fam[n] ||= new Set()).add(amt(o.modifyPrice.penalty)); }
  SC('TC-RESHOP-BIZ-15'); const tbl = Object.fromEntries(Object.entries(fam).map(([k, v]) => [k, [...v]])); st.penaltyByFamily = tbl;
  await runCase(st, 'TC-RESHOP-BIZ-15', async () => Object.values(tbl).every(v => v.length === 1) ? PASS(`one consistent penalty per fare family: ${JSON.stringify(tbl)}`, JSON.stringify(tbl)) : FAIL(`inconsistent penalty within a family: ${JSON.stringify(tbl)}`, { ev: [r], inferred: true }));
  const m = (r.res.offers.find(o => isCab(o, ECO)) || r.res.offers[0]).modifyPrice; SC('TC-REISSUE-BIZ-03');
  await runCase(st, 'TC-REISSUE-BIZ-03', async () => typeof amt(m.penalty) === 'number' && cur(m.penalty) ? PASS(`penalty ${amt(m.penalty)} ${cur(m.penalty)} present in Reshop modifyPrice`, 'change fee = modifyPrice.penalty; also in priceClasses rulesAndPenalties "Penalty Rule: (PenaltyType => Exchange)..."') : FAIL('no penalty/change fee in reissue pricing', { ev: [r], inferred: true })); }
save(); console.log('b2c done. exchangedEarly =', st.bState.exchangedEarly);
