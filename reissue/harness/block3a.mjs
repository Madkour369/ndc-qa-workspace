import * as L from './lib.mjs';
import { PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2 } from './lib.mjs';
const st = L.loadState(); const bk = (k) => L.BK(st, k);
const A = bk('A');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const route = (res, o) => (o.offerJourneys || []).map(j => res.journeys[j]).map(j => ({ origin: j.origin, destination: j.destination, dep: res.flightSegments[j.segmentRefIds[0]]?.departureDateTime }));
const segs = (res) => Object.values(res.flightSegments || {}).map(s => `${s.origin}-${s.destination} ${s.departureDateTime}`);
const tk = (r) => L.tickets(r.res);

// ---------- POS-04 re-pick a served route (BAH->DOH had no offers) ----------
{ let done = false; for (const [o, d] of [['DOH', 'DXB'], ['BAH', 'DXB'], ['CAI', 'DXB'], ['KWI', 'DXB']]) { const r = await L.reshopFor(A, [{ origin: o, destination: d, date: L.dplus(37) }]);
    if (r.status === 200 && r.res.offers?.length) { L.setCase('TC-RESHOP-POS-04'); await runCase(st, 'TC-RESHOP-POS-04', async () => PASS(`origin+destination change ${o}->${d}: ${r.res.offers.length} offers`, 'case example AMD->CAI has no offers on UAT (route sweep 2026-11-24 and Reshop NEG-15)')); done = true; break; } }
  if (!done) await runCase(st, 'TC-RESHOP-POS-04', async () => FAIL('no origin+destination change route returned offers (tried DOH-DXB, BAH-DXB, CAI-DXB, KWI-DXB)', { inferred: true })); }

// ---------- Chain A1: date change DXB->MCT D+30 -> D+37 ----------
const before = await L.retrieve({ ...L.idOf(A), surName: A.surName });
const origTickets = tk(before).map(t => t.ticketNumber);
const el = await L.eligibility(L.idOf(A));
const rs = await L.reshopFor(A, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(37) }]);
const offer = rs.res.offers.find(o => L.cabinOf(o) === 'ECONOMY');
const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId });
const ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId });
console.log('A1 exchange', ex.status, 'cid', ex.correlationId, 'ms', ex.ms, JSON.stringify(ex.res).slice(0, 500));
st.chainA1 = { exStatus: ex.status };
L.saveState(st);
if (ex.status !== 200) { for (const id of ['TC-EXCHANGE-POS-01', 'TC-RETRIEVE-POS-01', 'FLOW-V2-RI-01']) await runCase(st, id, async () => FAIL(`Exchange HTTP ${ex.status}: ${JSON.stringify(ex.res).slice(0, 200)}`, { ev: [before, el, rs, rp, ex] })); process.exit(0); }
const after = await L.retrieve({ ...L.idOf(A), surName: A.surName });
const newT = tk(ex).map(t => t.ticketNumber), exT = tk(ex), afT = tk(after);
const chainEv = [before, el, rs, rp, ex, after];
console.log('A1 tickets exch', JSON.stringify(exT.map(t => [t.ticketNumber, t.ticketStatus])), 'retr', JSON.stringify(afT.map(t => [t.ticketNumber, t.ticketStatus])), 'orig', origTickets, 'bookingStatus', after.res.bookingStatus);
console.log('segments after', segs(after.res), 'exchange pnr', ex.res.pnr, 'booked', A.pnr, 'token same?', ex.res.bookingToken === A.bookingToken);

await runCase(st, 'TC-EXCHANGE-POS-01', async () => {
  const issues = []; if (!ex.res.pnr) issues.push('no pnr'); if (ex.res.pnr !== A.pnr) issues.push(`pnr ${ex.res.pnr} != booked ${A.pnr}`); if (typeof ex.res.selectedOffer !== 'object') issues.push('no selectedOffer');
  if (exT.length !== 1) issues.push(`tickets ${exT.length} (expected 1 per passenger)`); if (exT.some(t => !t.ticketNumber || !t.ticketStatus)) issues.push('ticket without number/status');
  return issues.length ? FAIL(issues.join('; '), { ev: chainEv }) : PASS(`200; pnr ${ex.res.pnr} = booked pnr; ${exT.length} ticket(s) ${exT.map(t => t.ticketNumber + '/' + t.ticketStatus)}`);
});
await runCase(st, 'TC-EXCHANGE-INT-01', async () => ex.status === 200 && ex.res.pnr === A.pnr && exT.length ? PASS('Reprice ids accepted by Exchange: same pnr, tickets present') : FAIL('Exchange did not accept Reprice ids', { ev: chainEv }));
await runCase(st, 'TC-RETRIEVE-POS-01', async () => {
  const issues = []; if (after.status !== 200) issues.push(`Retrieve ${after.status}`); if (after.res.pnr !== A.pnr) issues.push('pnr differs');
  const sg = segs(after.res); if (!sg.some(s => s.includes(L.dplus(37).slice(0, 10)))) issues.push(`segments not on D+37: ${sg}`);
  const a = afT.filter(t => t.ticketStatus !== 'Voided').map(t => t.ticketNumber).sort().join(), b = newT.slice().sort().join(); if (a !== b) issues.push(`Retrieve tickets [${afT.map(t => t.ticketNumber + '/' + t.ticketStatus)}] != Exchange tickets [${newT}]`);
  return issues.length ? FAIL(issues.join('; '), { ev: chainEv }) : PASS(`Retrieve shows ${sg}; tickets equal Exchange tickets`);
});
await runCase(st, 'TC-RETRIEVE-INT-01', async () => after.status === 200 && after.res.pnr === ex.res.pnr && afT.map(t => t.ticketNumber).sort().join() === newT.slice().sort().join() ? PASS('Retrieve with Exchange pnr returns the reissued booking, tickets equal') : FAIL('Retrieve does not match Exchange', { ev: chainEv }));
await runCase(st, 'TC-REISSUE-BIZ-01', async () => ex.res.pnr === A.pnr && after.res.pnr === A.pnr ? PASS('pnr unchanged by reissue; no second PNR') : FAIL(`Exchange pnr ${ex.res.pnr}, Retrieve pnr ${after.res.pnr}, booked ${A.pnr}`, { ev: chainEv }));
await runCase(st, 'TC-RETRIEVE-VAL-01', async () => ex.res.pnr === after.res.pnr && after.res.pnr === A.pnr ? PASS('Exchange, Retrieve and original pnr are equal') : FAIL('pnr mismatch', { ev: chainEv }));
await runCase(st, 'FLOW-V2-RI-01', async () => [el, rs, rp, ex, after].every(r => r.status === 200) && ex.res.pnr === A.pnr && segs(after.res).some(s => s.includes(L.dplus(37).slice(0, 10))) && afT.map(t => t.ticketNumber).sort().join() === newT.slice().sort().join() ? PASS('200 at every hop (Search..Book..Retrieve in ARRANGE-A, then Eligibility, Reshop, Reprice, Exchange, Retrieve); same pnr; Retrieve shows D+37 and Exchange tickets') : FAIL('flow broke', { ev: chainEv }));
await runCase(st, 'TC-EXCHANGE-VAL-07', async () => {
  const rpO = rp.res.selectedOffer, exO = ex.res.selectedOffer; const sameFlights = JSON.stringify(route(rp.res, rpO)) === JSON.stringify(route(ex.res, exO));
  const rpTot = amt(rpO.priceDetails.totalAmount), exTot = amt(exO.priceDetails.totalAmount);
  return sameFlights && eq2(rpTot, exTot) ? PASS(`same flights, total ${exTot}`) : FAIL(`Exchange selectedOffer vs Reprice selectedOffer: flights equal=${sameFlights}; priceDetails.totalAmount Reprice ${rpTot} vs Exchange ${exTot}`, { ev: [rp, ex], inferred: true });
});
await runCase(st, 'TC-EXCHANGE-VAL-08', async () => { const uniq = new Set(newT).size === newT.length; const overlap = newT.filter(n => origTickets.includes(n)); return uniq && !overlap.length ? PASS(`new ${newT} differ from original ${origTickets}`) : FAIL(`unique ${uniq}; overlap with originals ${overlap}`, { ev: [before, ex], inferred: true }); });
await runCase(st, 'TC-EXCHANGE-BIZ-02', async () => { const pay = amt(rp.res.selectedOffer.modifyPrice.totalPayable), exTot = amt(ex.res.selectedOffer.priceDetails.totalAmount), exMod = ex.res.selectedOffer.modifyPrice;
  const note = `Reprice modifyPrice.totalPayable ${pay}; Exchange priceDetails.totalAmount ${exTot}; Exchange modifyPrice ${exMod ? JSON.stringify(exMod).slice(0, 160) : 'null'}`;
  const okAmt = eq2(exTot, pay) || (exMod && eq2(amt(exMod.totalPayable), pay));
  return okAmt ? PASS('charged amount matches Reprice totalPayable. ' + note) : FAIL(`Exchange amount does not equal the Reprice totalPayable and the response carries no charged-amount field. ${note}`, { ev: [rp, ex], inferred: true }); });
await runCase(st, 'TC-EXCHANGE-BIZ-03', async () => { const so = ex.res.selectedOffer, pd = so.priceDetails; const iss = [];
  if (!eq2(r2(amt(pd.totalBaseAmount) + amt(pd.totalTaxAmount)), amt(pd.totalAmount))) iss.push(`base ${amt(pd.totalBaseAmount)} + tax ${amt(pd.totalTaxAmount)} != total ${amt(pd.totalAmount)}`);
  const taxSum = r2((pd.taxesAndFees || []).reduce((a, t) => a + amt(t.amount), 0)); if ((pd.taxesAndFees || []).length && !eq2(taxSum, amt(pd.totalTaxAmount))) iss.push(`sum(taxesAndFees) ${taxSum} != totalTaxAmount ${amt(pd.totalTaxAmount)}`);
  const pf = so.passengerFareBreakdown || []; const pt = r2(pf.reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); if (pf.length && !eq2(pt, amt(pd.totalAmount))) iss.push(`sum(pax total x qty) ${pt} != totalAmount ${amt(pd.totalAmount)}`);
  return iss.length ? FAIL(iss.join('; '), { ev: [ex] }) : PASS(`reconciles: base ${amt(pd.totalBaseAmount)} + tax ${amt(pd.totalTaxAmount)} = ${amt(pd.totalAmount)}`, `penalty/change fee is not itemised in Exchange priceDetails (modifyPrice=${JSON.stringify(so.modifyPrice)?.slice(0, 80)})`); });
await runCase(st, 'TC-REISSUE-BIZ-05', async () => { const c = { reshop: cur(offer.modifyPrice.totalPayable), reprice: cur(rp.res.selectedOffer.modifyPrice.totalPayable), exchange: cur(ex.res.selectedOffer.priceDetails.totalAmount), booking: cur(before.res.selectedOffer.priceDetails.totalAmount) }; return new Set(Object.values(c)).size === 1 ? PASS(`one currency ${c.reshop}`) : FAIL(`currencies differ ${JSON.stringify(c)}`, { ev: chainEv }); });
await runCase(st, 'TC-RETRIEVE-BIZ-01', async () => { const s = afT.map(t => t.ticketStatus); return afT.length && s.every(x => x === 'Booked') ? PASS(`new ticket status ${[...new Set(s)]}`, `ticketStatus values: ${[...new Set(s)]}`) : FAIL(`ticket statuses ${s}`, { ev: [after] }); });
await runCase(st, 'TC-RETRIEVE-BIZ-02', async () => { const orig = afT.filter(t => origTickets.includes(t.ticketNumber)); const active = orig.filter(t => t.ticketStatus === 'Booked');
  return after.res.bookingStatus === 'Booked' && !active.length ? PASS(`bookingStatus ${after.res.bookingStatus}; original tickets ${origTickets} not listed as active`, `original tickets still listed: ${orig.length}`) : FAIL(`bookingStatus ${after.res.bookingStatus}; original tickets listed active: ${active.map(t => t.ticketNumber)}`, { ev: [before, after], inferred: true }); });
await runCase(st, 'TC-RETRIEVE-BIZ-03', async () => { const rsTot = amt(offer.priceDetails.totalAmount), orig = amt(before.res.selectedOffer.priceDetails.totalAmount), aft = amt(after.res.selectedOffer.priceDetails.totalAmount), pay = amt(rp.res.selectedOffer.modifyPrice.totalPayable);
  const note = `Retrieve total after ${aft}; Reshop offer total ${rsTot}; original total ${orig}; original + totalPayable ${r2(orig + pay)}`;
  return eq2(aft, rsTot) ? PASS('Retrieve price = Reshop offer price. ' + note) : (eq2(aft, orig + pay) ? PASS('Retrieve price = original + exchange amount. ' + note, note) : FAIL('Retrieve price matches none of the expected values. ' + note, { ev: [before, rs, after], inferred: true })); });
await runCase(st, 'TC-EXCHANGE-REG-01', async () => { const want = ['supplier', 'pnr', 'gdsPNR', 'bookingToken', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'passengersList', 'contacts', 'isBspCommissionApplied', 'diRemarks', 'emdTickets', 'voidCapability', 'creationDate', 'ticketingDate', 'tickets', 'passengersSelectedAncillaries', 'passengersSelectedSeats', 'holdExpirationDate', 'selectedOffer']; const miss = want.filter(k => !(k in ex.res)); return miss.length ? FAIL(`missing ${miss}`, { ev: [ex] }) : PASS('Exchange response has all Swagger-documented fields'); });
await runCase(st, 'TC-RETRIEVE-SEC-01', async () => { const r = await L.retrieve({ ...L.idOf(A), surName: A.surName }, { key: 'omit' }); return r.status === 401 && !/"tickets"/.test(JSON.stringify(r.res)) ? PASS('Retrieve of reissued PNR without x-api-key -> 401') : FAIL(`HTTP ${r.status}; body ${r.status === 200 ? 'contains booking data (pnr ' + r.res?.pnr + ')' : JSON.stringify(r.res).slice(0, 100)}`, { ev: [r] }); });
// NEG-02: second Exchange with the same repriced offer
{ const ex2 = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const ret2 = await L.retrieve({ ...L.idOf(A), surName: A.surName });
  await runCase(st, 'TC-EXCHANGE-NEG-02', async () => { const t2 = tk(ret2).map(t => t.ticketNumber).sort().join(); return ex2.status === 409 && t2 === afT.map(t => t.ticketNumber).sort().join() ? PASS('second Exchange 409; ticket set unchanged', `${bodyOf(ex2)}`) : FAIL(`second Exchange HTTP ${ex2.status}; tickets after: ${tk(ret2).map(t => t.ticketNumber + '/' + t.ticketStatus)}; before ${afT.map(t => t.ticketNumber)}`, { ev: [ex, ex2, ret2] }); }); }
function bodyOf(r) { return String(r.res?.ErrorMessage ?? r.res?.errorMessage ?? JSON.stringify(r.res)).slice(0, 100) + ' ' + JSON.stringify(r.res?.Context ?? r.res?.context ?? '').slice(0, 120); }
// stale ids after a newer Reshop is tested on B (block3b).

// ---------- Chain A2: second consecutive exchange (D+37 -> D+44) = approved substitute for BND-02 / BND-03 ----------
const b2 = await L.retrieve({ ...L.idOf(A), surName: A.surName });
const el2 = await L.eligibility(L.idOf(A));
const rs2 = await L.reshopFor(A, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(44) }]);
const of2 = rs2.res.offers?.find(o => L.cabinOf(o) === 'ECONOMY');
const rp2 = of2 && await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: of2.offerId });
const ex2c = rp2 && await L.exchange({ responseId: rp2.res.responseId, selectedOfferId: rp2.res.selectedOffer.offerId });
const a2 = ex2c && await L.retrieve({ ...L.idOf(A), surName: A.surName });
const ev2 = [b2, el2, rs2, rp2, ex2c, a2].filter(Boolean);
const t2 = a2 ? tk(a2) : [];
const obs = { eligibility2: el2.status + ' ' + JSON.stringify(el2.res), reshop2: `${rs2.status}, ${rs2.res.offers?.length} offers`, penalty1: amt(rp.res.selectedOffer.modifyPrice.penalty), penalty2: rp2 && amt(rp2.res.selectedOffer.modifyPrice.penalty), totalPayable1: amt(rp.res.selectedOffer.modifyPrice.totalPayable), totalPayable2: rp2 && amt(rp2.res.selectedOffer.modifyPrice.totalPayable),
  exchange2: ex2c && ex2c.status, pnr2: ex2c?.res?.pnr, tickets1: newT, tickets2: ex2c ? tk(ex2c).map(t => t.ticketNumber) : null, retrieveTickets2: t2.map(t => `${t.ticketNumber}/${t.ticketStatus}`), bookingToken: { original: A.bookingToken?.slice(0, 8) + '…', ex1: ex.res.bookingToken?.slice(0, 8) + '…', ex2: ex2c?.res?.bookingToken?.slice(0, 8) + '…', retrieve2: a2?.res?.bookingToken?.slice(0, 8) + '…' }, bookingStatus2: a2?.res?.bookingStatus, segments2: a2 && segs(a2.res), voidCapability: [before.res.voidCapability, ex.res.voidCapability, ex2c?.res?.voidCapability] };
st.twoExchange = obs; L.saveState(st);
console.log('2-exchange', JSON.stringify(obs, null, 1));
const okBoth = ex2c && ex2c.status === 200 && ex2c.res.pnr === A.pnr && a2.res.pnr === A.pnr;
await runCase(st, 'EXTRA-2XCHG', async () => okBoth ? PASS(`second consecutive exchange OK on the same PNR: ${JSON.stringify(obs.tickets2)}`, JSON.stringify(obs)) : FAIL(`second exchange failed: ${ex2c?.status} ${ex2c && bodyOf(ex2c)}`, { ev: ev2 }));
await runCase(st, 'TC-EXCHANGE-BND-03', async () => okBoth ? PASS('SUBSTITUTED per sign-off (30-minute wait not run): 2 consecutive exchanges succeeded; see EXTRA-2XCHG for ticket/token/price behaviour', JSON.stringify(obs)) : FAIL(`substitute check failed: ${ex2c?.status}`, { ev: ev2 }));
st.chainDone = { ...(st.chainDone || {}), A: true }; L.saveState(st);
console.log('block3a done');
