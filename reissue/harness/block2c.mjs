import * as L from './lib.mjs';
import { PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2 } from './lib.mjs';
const st = L.loadState(); const bk = (k) => L.BK(st, k);
const A = bk('A'), B = bk('B'), C = bk('C'), D = bk('D'), E = bk('E'), F = bk('F'), G = bk('G'), H = bk('H');
const D37 = L.dplus(37);
const bodyText = (r) => typeof r.res === 'string' ? r.res : JSON.stringify(r.res || '');
const noData = (r) => !/"offers"\s*:\s*\[\s*\{|"isChangeable"\s*:\s*true|"selectedOffer"|"tickets"/.test(bodyText(r));
const route = (rs, o) => o.offerJourneys.map(j => rs.res.journeys[j]).map(j => ({ origin: j.origin, destination: j.destination, dep: rs.res.flightSegments[j.segmentRefIds[0]]?.departureDateTime }));
const mpIssues = (o) => { const m = o.modifyPrice, out = []; const b = amt(m.baseDifference), t = amt(m.taxDifference), tw = amt(m.totalPayableWithoutPenalty), p = amt(m.penalty), tp = amt(m.totalPayable);
  if (!eq2(r2(b + t), tw)) out.push(`base+tax ${r2(b + t)} != ${tw}`); if (!eq2(r2(tw + p), tp)) out.push(`${tw}+${p} != ${tp}`);
  const pf = m.passengerFareBreakdown || []; const sum = (f) => r2(pf.reduce((a, x) => a + (amt(x[f]) || 0) * x.passengerQuantity, 0));
  if (!eq2(sum('paxTotalAmount'), tp)) out.push(`pax total ${sum('paxTotalAmount')} != ${tp}`); if (!eq2(sum('paxBaseAmount'), b)) out.push(`pax base ${sum('paxBaseAmount')} != ${b}`); if (!eq2(sum('paxTotalTaxAmount'), t)) out.push(`pax tax ${sum('paxTotalTaxAmount')} != ${t}`); if (!eq2(sum('penalty'), p)) out.push(`pax pen ${sum('penalty')} != ${p}`); return out; };
async function expectReject(id, r, { codes = [400], field, inferred = false, note = '' } = {}) {
  return runCase(st, id, async () => { const t = `HTTP ${r.status} ${typeof r.res === 'object' && r.res ? `code=${r.res.ErrorCode ?? r.res.errorCode ?? ''} msg=${String(r.res.ErrorMessage ?? r.res.errorMessage ?? '').slice(0, 80)}` : ''}`;
    if (r.status === 500) return FAIL(`${t} (server error)`, { ev: [r], inferred });
    if (codes.includes(r.status) && noData(r)) { const named = field ? new RegExp(field, 'i').test(bodyText(r)) : true; return PASS(`${t}${note}`, named ? undefined : `does not name "${field}"`); }
    return FAIL(`expected ${codes.join('/')}, ${t}`, { ev: [r], inferred }); }); }

// ---------- B: Reshop -> Reprice (ids for the Exchange validations) ----------
L.setCase('SHARED-B');
const rsB1 = await L.reshopFor(B, [{ origin: 'MCT', destination: 'DXB', date: D37 }]);
const oB = rsB1.res.offers[0];
const rpB1 = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId });
console.log('B reshop', rsB1.status, rsB1.res.offers?.length, 'reprice', rpB1.status);
const ids = { responseId: rpB1.res.responseId, selectedOfferId: rpB1.res.selectedOffer.offerId };
st.bState = { exchangedEarly: false };
const watch = (r) => { if (r.status === 200) { st.bState.exchangedEarly = true; console.log('!!! unexpected Exchange 200 on B'); } return r; };

for (const [n, body, field] of [[1, { ...ids, supplier: undefined }, 'supplier'], [2, { ...ids, credentialsSelector: undefined }, 'credentialsSelector'], [3, { selectedOfferId: ids.selectedOfferId }, 'responseId'], [4, { responseId: ids.responseId }, 'selectedOfferId']]) {
  L.setCase(`TC-EXCHANGE-VAL-0${n}`); const r = watch(await L.exchange(body)); await expectReject(`TC-EXCHANGE-VAL-0${n}`, r, { field });
}
L.setCase('TC-EXCHANGE-VAL-05'); await expectReject('TC-EXCHANGE-VAL-05', watch(await L.exchange({ responseId: '', selectedOfferId: '' })));
L.setCase('TC-EXCHANGE-VAL-06'); await expectReject('TC-EXCHANGE-VAL-06', watch(await L.exchange({ ...ids, credentialsSelector: 'UAE' })), { codes: [400, 409] });
L.setCase('TC-EXCHANGE-SEC-01'); { const r = watch(await L.exchange(ids, { key: 'omit' })); const rt = await L.retrieve({ ...L.idOf(B), surName: B.surName });
  await runCase(st, 'TC-EXCHANGE-SEC-01', async () => r.status === 401 && noData(r) && L.tickets(rt.res).every(t => t.ticketStatus === 'Booked') ? PASS('401; follow-up Retrieve shows original tickets unchanged') : FAIL(`Exchange HTTP ${r.status}; retrieve tickets ${JSON.stringify(L.tickets(rt.res).map(t => t.ticketStatus))}`, { ev: [r, rt] })); }
L.setCase('TC-EXCHANGE-SEC-02'); { const r = watch(await L.exchange(ids, { key: 'invalid-key-value' })); await expectReject('TC-EXCHANGE-SEC-02', r, { codes: [401] }); }
{ const m = watch(await L.exchange(ids, { clientId: null })); const bad = watch(await L.exchange(ids, { clientId: 'NOT-A-CLIENT' })); L.setCase('TC-EXCHANGE-SEC-03');
  await runCase(st, 'TC-EXCHANGE-SEC-03', async () => (m.status === 401 && bad.status === 401) ? PASS('401 for missing and invalid Client-Id') : FAIL(`missing -> ${m.status}, invalid -> ${bad.status}`, { ev: [m, bad] })); }
for (const ep of ['REPRICE']) {
  L.setCase(`TC-${ep}-SEC-01`); await expectReject(`TC-${ep}-SEC-01`, await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId }, { key: 'omit' }), { codes: [401] });
  L.setCase(`TC-${ep}-SEC-02`); await expectReject(`TC-${ep}-SEC-02`, await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId }, { key: 'invalid-key-value' }), { codes: [401] });
  const m = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId }, { clientId: null }); const bad = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId }, { clientId: 'NOT-A-CLIENT' }); L.setCase(`TC-${ep}-SEC-03`);
  await runCase(st, `TC-${ep}-SEC-03`, async () => (m.status === 401 && bad.status === 401) ? PASS('401 for missing and invalid Client-Id') : FAIL(`missing -> ${m.status}, invalid -> ${bad.status}`, { ev: [m, bad] }));
}
L.setCase('TC-EXCHANGE-SEC-04'); await expectReject('TC-EXCHANGE-SEC-04', watch(await L.exchange({ ...ids, credentialsSelector: 'UAE' })), { codes: [400, 409] });
L.setCase('TC-EXCHANGE-NEG-03'); await expectReject('TC-EXCHANGE-NEG-03', watch(await L.exchange({ responseId: 'UNKNOWN-RESPONSE-ID', selectedOfferId: 'UNKNOWN-OFFER-ID' })), { codes: [400, 409], inferred: true });
L.setCase('TC-EXCHANGE-NEG-01'); { const r = watch(await L.exchange({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId }));
  await expectReject('TC-EXCHANGE-NEG-01', r, { codes: [400, 409], inferred: true }); }
// REISSUE-NEG-01: same error body for a missing supplier on all four endpoints
{ L.setCase('TC-REISSUE-NEG-01'); const e = await L.eligibility({ ...L.idOf(A), supplier: undefined }); const s = await L.reshop({ ...L.idOf(A), supplier: undefined, searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: D37 }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }] });
  const p = await L.reprice({ responseId: rsB1.res.responseId, selectedOfferId: oB.offerId, supplier: undefined }); const x = watch(await L.exchange({ ...ids, supplier: undefined }));
  const shape = (r) => `${r.status}:${Object.keys(r.res || {}).join(',')}`; const shapes = [e, s, p, x].map(shape);
  await runCase(st, 'TC-REISSUE-NEG-01', async () => new Set(shapes).size === 1 ? PASS('same status and envelope keys on all four endpoints') : FAIL(`envelopes differ: ${shapes.map((v, i) => ['Eligibility', 'Reshop', 'Reprice', 'Exchange'][i] + '=' + v).join(' | ')}`, { ev: [e, s, p, x], inferred: true })); }
// REG-05: reissue endpoints do not exist in V1
{ L.setCase('TC-REISSUE-REG-05'); const rs = []; for (const rt of ['api/Reissue/Eligibility', 'api/v1/Reissue/Eligibility', 'api/FlightBooking/Reissue']) rs.push(await L.call('POST', rt, { supplier: 'OmanAirV17', credentialsSelector: 'EGY', pnr: A.pnr, gdsPNR: A.gdsPNR }));
  await runCase(st, 'TC-REISSUE-REG-05', async () => rs.every(r => r.status === 404) ? PASS('V1-style reissue routes return 404') : FAIL(rs.map(r => `${r.route}->${r.status}`).join(', '), { ev: [rs.find(r => r.status !== 404)] })); }
st.bIds = { ...ids, rsB1: rsB1.res.responseId, oB: oB.offerId };

// ---------- Multi-passenger / cabin read-only reshops ----------
const d37 = [{ origin: 'DXB', destination: 'MCT', date: D37 }];
const mix = async (key, id, pos) => { const b = bk(key); const r = await L.reshopFor(b, d37); L.setCase(id); const offers = r.res.offers || [];
  const types = Object.entries(b.pax).filter(([, c]) => c).map(([t, c]) => `${t}${c}`);
  await runCase(st, id, async () => { if (r.status !== 200 || !r.res.responseId || !offers.length) return FAIL(`HTTP ${r.status} offers ${offers.length}`, { ev: [r] });
    const bad = offers.filter(o => { const pf = o.modifyPrice.passengerFareBreakdown || []; return !Object.entries(b.pax).filter(([, c]) => c).every(([t, c]) => pf.find(x => x.passengerTypeCode === t && x.passengerQuantity === c)); });
    return bad.length ? FAIL(`${bad.length} offers do not price all passengers (${types})`, { ev: [r] }) : PASS(`${offers.length} offers priced for ${types.join('+')}`); }); return r; };
const rC = await mix('C', 'TC-RESHOP-POS-08'); await mix('D', 'TC-RESHOP-POS-06'); await mix('E', 'TC-RESHOP-POS-07'); await mix('F', 'TC-RESHOP-POS-09');
{ L.setCase('TC-ELIG-POS-03'); const r = await L.eligibility(L.idOf(C)); await runCase(st, 'TC-ELIG-POS-03', async () => r.status === 200 && r.res.isChangeable === true ? PASS('ADT+CHD+INF: 200, isChangeable=true') : FAIL(`HTTP ${r.status}`, { ev: [r] })); }
await runCase(st, 'TC-RESHOP-BIZ-12', async () => { const offers = rC.res.offers; const bad = []; const tbl = {};
  offers.forEach((o, i) => { const pf = o.modifyPrice.passengerFareBreakdown; const ts = pf.map(x => x.passengerTypeCode).sort().join(','); if (ts !== 'ADT,CHD,INF') bad.push(`o${i} types ${ts}`); const ii = mpIssues(o); if (ii.length) bad.push(`o${i} ${ii.join(';')}`); for (const x of pf) if (!cur(x.penalty) || !cur(x.paxTotalAmount)) bad.push(`o${i} ${x.passengerTypeCode} missing currency`); });
  const pf = offers[0].modifyPrice.passengerFareBreakdown; for (const x of pf) tbl[x.passengerTypeCode] = amt(x.penalty);
  return bad.length ? FAIL(bad.slice(0, 3).join('; '), { ev: [rC] }) : PASS(`ADT/CHD/INF entries, reconcile; penalties ${JSON.stringify(tbl)}`, `CHD/INF penalty relative to ADT: ${JSON.stringify(tbl)}`); });
{ const rG = await L.reshopFor(G, d37); L.setCase('TC-RESHOP-BND-12'); const offers = rG.res.offers || []; const up = offers.find(o => L.cabinOf(o) === 'BUSINESS');
  await runCase(st, 'TC-RESHOP-BND-12', async () => { if (rG.status !== 200 || !offers.length) return FAIL(`HTTP ${rG.status}`, { ev: [rG] }); const bad = []; for (const o of [offers[0], up].filter(Boolean)) { const q = Object.fromEntries(o.modifyPrice.passengerFareBreakdown.map(x => [x.passengerTypeCode, x.passengerQuantity])); if (q.ADT !== 5 || q.CHD !== 2 || q.INF !== 2) bad.push(`qty ${JSON.stringify(q)}`); const ii = mpIssues(o); if (ii.length) bad.push(ii.join(';')); }
    return bad.length ? FAIL(bad.join(' | '), { ev: [rG] }) : PASS(`9 pax: qty 5/2/2; first offer${up ? ' and Business offer' : ''} reconcile`); }); }
{ const rH = await L.reshopFor(H, d37); L.setCase('TC-RESHOP-BIZ-03'); const offers = rH.res.offers || []; const eco = offers.filter(o => L.cabinOf(o) === 'ECONOMY');
  await runCase(st, 'TC-RESHOP-BIZ-03', async () => eco.length ? PASS(`Business booking reshopped: ${eco.length} Economy offers`, `Economy offer modifyPrice sample ${JSON.stringify(eco[0].modifyPrice.totalPayable)} base ${amt(eco[0].modifyPrice.baseDifference)}`) : FAIL(`no Economy offer for Business booking (offers ${offers.length}: ${[...new Set(offers.map(L.cabinOf))]})`, { ev: [rH], inferred: true }));
  await runCase(st, 'TC-REISSUE-BIZ-07', async () => { const neg = offers.filter(o => ['totalPayable', 'penalty', 'totalPayableWithoutPenalty'].some(k => amt(o.modifyPrice[k]) < 0)); const e0 = eco[0]; if (!e0) return BLOCKED('no downgrade offer'); const m = e0.modifyPrice;
    return neg.length ? FAIL(`negative amounts on ${neg.length} offers: ${JSON.stringify(neg[0].modifyPrice).slice(0, 200)}`, { ev: [rH] }) : PASS('downgrade: no negative total charged', `downgrade offer: baseDifference ${amt(m.baseDifference)}, taxDifference ${amt(m.taxDifference)}, penalty ${amt(m.penalty)}, totalPayable ${amt(m.totalPayable)}; new fare ${amt(e0.priceDetails.totalAmount)}; residual value is not exposed in any field`); }); }
// POS-02/03/04/10 (route / date changes)
{ const rsB = await L.reshopFor(B, [{ origin: 'MCT', destination: 'DOH', date: D37 }]); L.setCase('TC-RESHOP-POS-02'); const offers = rsB.res.offers || [];
  await runCase(st, 'TC-RESHOP-POS-02', async () => { const bad = offers.filter(o => route(rsB, o).some(r => r.destination !== 'DOH')); return rsB.status === 200 && offers.length && !bad.length ? PASS(`destination change MCT->DOH: ${offers.length} offers, all arrive DOH`) : FAIL(`HTTP ${rsB.status} offers ${offers.length} bad ${bad.length}`, { ev: [rsB], inferred: true }); }); }
{ const r = await L.reshopFor(A, [{ origin: 'DOH', destination: 'MCT', date: D37 }]); L.setCase('TC-RESHOP-POS-03'); const offers = r.res.offers || [];
  await runCase(st, 'TC-RESHOP-POS-03', async () => { const bad = offers.filter(o => route(r, o).some(x => x.origin !== 'DOH')); return r.status === 200 && offers.length && !bad.length ? PASS(`origin change DOH->MCT: ${offers.length} offers`) : FAIL(`HTTP ${r.status} offers ${offers.length}`, { ev: [r], inferred: true }); }); }
{ const r = await L.reshopFor(A, [{ origin: 'BAH', destination: 'DOH', date: D37 }]); L.setCase('TC-RESHOP-POS-04'); const offers = r.res.offers || [];
  await runCase(st, 'TC-RESHOP-POS-04', async () => r.status === 200 && offers.length ? PASS(`origin+destination change BAH->DOH: ${offers.length} offers`, 'AMD->CAI (example in case) has no offers on UAT; BAH->DOH used') : FAIL(`HTTP ${r.status} offers ${offers.length}`, { ev: [r], inferred: true })); }
{ const r = await L.reshopFor(B, [{ origin: 'MCT', destination: 'BAH', date: L.dplus(40) }]); L.setCase('TC-RESHOP-POS-10'); const offers = r.res.offers || [];
  await runCase(st, 'TC-RESHOP-POS-10', async () => { const bad = offers.filter(o => route(r, o).some(x => x.destination !== 'BAH' || !String(x.dep).startsWith(L.dplus(40).slice(0, 10)))); return r.status === 200 && offers.length && !bad.length ? PASS(`date+destination change: ${offers.length} offers MCT->BAH on D+40`) : FAIL(`HTTP ${r.status} offers ${offers.length} bad ${bad.length}`, { ev: [r], inferred: true }); }); }
// BIZ-15: penalty per fare family, BIZ-03 REISSUE: penalty present with currency
{ const r = await L.reshopFor(A, d37); const fam = {}; for (const o of r.res.offers) { const pcId = o.passengerFareBreakdown[0].segmentDetails[0].priceClassRefId; const n = r.res.priceClasses[pcId]?.priceClassName; (fam[n] = fam[n] || new Set()).add(amt(o.modifyPrice.penalty)); }
  L.setCase('TC-RESHOP-BIZ-15'); const tbl = Object.fromEntries(Object.entries(fam).map(([k, v]) => [k, [...v]]));
  await runCase(st, 'TC-RESHOP-BIZ-15', async () => Object.values(tbl).every(v => v.length === 1) ? PASS(`one consistent penalty per fare family: ${JSON.stringify(tbl)}`, JSON.stringify(tbl)) : FAIL(`inconsistent penalty within a family: ${JSON.stringify(tbl)}`, { ev: [r] }));
  const m = r.res.offers[0].modifyPrice; L.setCase('TC-REISSUE-BIZ-03');
  await runCase(st, 'TC-REISSUE-BIZ-03', async () => typeof amt(m.penalty) === 'number' && cur(m.penalty) ? PASS(`penalty ${amt(m.penalty)} ${cur(m.penalty)} present in Reshop modifyPrice`, 'Supplier change fee is exposed only as modifyPrice.penalty; there is no separate change-fee field') : FAIL('no penalty/change fee in reissue pricing', { ev: [r] })); }
L.saveState(st); console.log('block2c done');
