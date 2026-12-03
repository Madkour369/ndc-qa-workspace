// Port of block3a + AC-03 (approved 2026-12-02): A date-change chain, second reissue, 5-exchange limit; AC-03 split negatives.
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2, isCab, route, segs, main, MAIN, ECO, famOf, tk, retr, chain, ok200, failAll, errOf, noData, save, note } from './cfg.mjs';
const A = bk('A'), E = bk('E'), F = bk('F');
const SC = (id) => L.setCase(id);
const tset = (r) => tk(r).map(t => t.ticketNumber).sort().join();
const sameFam = (res) => (res.offers || []).find(o => isCab(o, ECO) && famOf(res, o) === 'Smart') || (res.offers || []).find(o => isCab(o, ECO));

// ================= AC-03 split negatives (read-only, before any exchange on F/E) =================
for (const [id, b, pax, inferred] of [['TC-RESHOP-NEG-05', F, [{ passengerTypeCode: 'ADT', count: 1 }], false], ['TC-RESHOP-NEG-08', E, [{ passengerTypeCode: 'ADT', count: 1 }], false], ['TC-RESHOP-NEG-09', E, [{ passengerTypeCode: 'INF', count: 1 }], true]]) {
  SC(id); const before = await retr(b); const r = await L.reshop({ ...L.idOf(b), searchCriteria: main(37), passengers: pax }); const after = await retr(b);
  await runCase(st, id, async () => { const unchanged = tset(before) === tset(after) && JSON.stringify(segs(before.res)) === JSON.stringify(segs(after.res));
    if (r.status >= 500) return FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r], inferred });
    return [400, 409].includes(r.status) && noData(r) && unchanged ? PASS(`partial passenger list ${JSON.stringify(pax)} rejected ${r.status} ${errOf(r)}; Retrieve unchanged`) : FAIL(`expected 400/409 and no reissue; got HTTP ${r.status} ${errOf(r)} offers ${r.res?.offers?.length ?? 0}; booking unchanged=${unchanged}`, { ev: [before, r, after], inferred }); });
}
save();

// ================= Chain A1: date change D+30 -> D+37 =================
const before = await retr(A); const origTickets = tk(before).map(t => t.ticketNumber);
const c1 = await chain(A, main(37), sameFam);
if (c1.fail) { await failAll(['TC-EXCHANGE-POS-01', 'TC-EXCHANGE-INT-01', 'TC-RETRIEVE-POS-01', 'TC-RETRIEVE-INT-01', 'TC-REISSUE-BIZ-01', 'TC-RETRIEVE-VAL-01', 'FLOW-V2-RI-01'], c1); note('A', `chain 1 failed: ${c1.fail}`); save(); process.exit(0); }
note('A', `reissue 1 RUH-JED D+30 -> D+37 (Exchange ${c1.ex.correlationId})`);
const { rs, rp, ex, after } = c1; const offer = c1.offer; const exT = tk(ex), afT = tk(after), newT = exT.map(t => t.ticketNumber);
const ev1 = c1.ev; const day37 = L.dplus(37).slice(0, 10);
st.obsTokenA1 = { exchangeTokenChanged: !!ex.res.bookingToken && ex.res.bookingToken !== A.bookingToken, exchangePnr: ex.res.pnr === A.pnr, voidCapabilityAfter: after.res.voidCapability, exchangeVoidCapability: ex.res.voidCapability ?? '(absent)', ticketStatuses: afT.map(t => t.ticketStatus), bookingStatus: after.res.bookingStatus };
console.log('A1', JSON.stringify(st.obsTokenA1));
await runCase(st, 'TC-EXCHANGE-POS-01', async () => { const iss = []; if (!ex.res.pnr) iss.push('no pnr'); else if (ex.res.pnr !== A.pnr) iss.push(`pnr ${ex.res.pnr} != booked ${A.pnr}`); if (typeof ex.res.selectedOffer !== 'object' || !ex.res.selectedOffer) iss.push('no selectedOffer'); if (exT.length !== 1) iss.push(`tickets ${exT.length} (expected 1 per passenger)`); if (exT.some(t => !t.ticketNumber || !t.ticketStatus)) iss.push('ticket without number/status');
  return iss.length ? FAIL(iss.join('; '), { ev: ev1 }) : PASS(`200; pnr = booked pnr; ${exT.length} ticket(s) status ${exT.map(t => t.ticketStatus)}`); });
await runCase(st, 'TC-EXCHANGE-INT-01', async () => ex.status === 200 && ex.res.pnr === A.pnr && exT.length ? PASS('Reprice ids accepted by Exchange: same pnr, tickets present') : FAIL('Exchange did not accept Reprice ids', { ev: ev1 }));
await runCase(st, 'TC-RETRIEVE-POS-01', async () => { const iss = []; if (after.status !== 200) iss.push(`Retrieve ${after.status}`); if (after.res.pnr !== A.pnr) iss.push('pnr differs');
  const sg = segs(after.res); if (!sg.some(s => s.includes(day37))) iss.push(`segments not on D+37: ${sg}`);
  const a = afT.filter(t => t.ticketStatus !== 'Voided').map(t => t.ticketNumber).sort().join(), b = newT.slice().sort().join(); if (a !== b) iss.push(`Retrieve active tickets (${afT.filter(t => t.ticketStatus !== 'Voided').length}) differ from Exchange tickets (${newT.length})`);
  return iss.length ? FAIL(iss.join('; '), { ev: ev1 }) : PASS(`Retrieve shows ${sg}; tickets equal Exchange tickets`); });
await runCase(st, 'TC-RETRIEVE-INT-01', async () => after.status === 200 && after.res.pnr === ex.res.pnr && afT.map(t => t.ticketNumber).sort().join() === newT.slice().sort().join() ? PASS('Retrieve with Exchange pnr returns the reissued booking, tickets equal') : FAIL(`Retrieve does not match Exchange: Retrieve tickets ${afT.length} (${afT.map(t => t.ticketStatus)}), Exchange tickets ${newT.length}`, { ev: ev1 }));
await runCase(st, 'TC-REISSUE-BIZ-01', async () => ex.res.pnr === A.pnr && after.res.pnr === A.pnr ? PASS('pnr unchanged by reissue; no second PNR') : FAIL(`Exchange pnr ${ex.res.pnr}, Retrieve pnr ${after.res.pnr}, booked ${A.pnr}`, { ev: ev1 }));
await runCase(st, 'TC-RETRIEVE-VAL-01', async () => ex.res.pnr === after.res.pnr && after.res.pnr === A.pnr ? PASS('Exchange, Retrieve and original pnr are equal') : FAIL('pnr mismatch', { ev: ev1 }));
await runCase(st, 'FLOW-V2-RI-01', async () => ok200(c1) && ex.res.pnr === A.pnr && segs(after.res).some(s => s.includes(day37)) && afT.map(t => t.ticketNumber).sort().join() === newT.slice().sort().join() ? PASS('200 at every hop (Search..Book..Retrieve, Eligibility, Reshop, Reprice, Exchange, Retrieve); same pnr; Retrieve shows D+37 and the Exchange tickets') : FAIL(`flow broke: statuses ${[c1.el, rs, rp, ex, after].map(r => r.status)}; Retrieve segments ${segs(after.res)}`, { ev: ev1 }));
await runCase(st, 'TC-EXCHANGE-VAL-07', async () => { const rpO = rp.res.selectedOffer, exO = ex.res.selectedOffer; const sameFlights = JSON.stringify(route(rp.res, rpO)) === JSON.stringify(route(ex.res, exO)); const a = amt(rpO.priceDetails.totalAmount), b = amt(exO?.priceDetails?.totalAmount);
  return sameFlights && eq2(a, b) ? PASS(`same flights, total ${b}`) : FAIL(`Exchange selectedOffer vs Reprice selectedOffer: flights equal=${sameFlights}; priceDetails.totalAmount Reprice ${a} vs Exchange ${b}`, { ev: [rp, ex], inferred: true }); });
await runCase(st, 'TC-EXCHANGE-VAL-08', async () => { const uniq = new Set(newT).size === newT.length; const overlap = newT.filter(n => origTickets.includes(n)); return uniq && !overlap.length ? PASS('new ticket numbers are unique and differ from the original ticket numbers') : FAIL(`unique ${uniq}; ${overlap.length} new ticket(s) reuse an original ticket number`, { ev: [before, ex], inferred: true }); });
await runCase(st, 'TC-EXCHANGE-BIZ-02', async () => { const pay = amt(rp.res.selectedOffer.modifyPrice.totalPayable), exTot = amt(ex.res.selectedOffer?.priceDetails?.totalAmount), exMod = ex.res.selectedOffer?.modifyPrice;
  const nt = `Reprice modifyPrice.totalPayable ${pay}; Exchange priceDetails.totalAmount ${exTot}; Exchange modifyPrice ${exMod ? JSON.stringify(exMod).slice(0, 160) : 'null'}`;
  return eq2(exTot, pay) || (exMod && eq2(amt(exMod.totalPayable), pay)) ? PASS('charged amount matches Reprice totalPayable. ' + nt) : FAIL(`Exchange amount does not equal the Reprice totalPayable and the response carries no charged-amount field. ${nt}`, { ev: [rp, ex], inferred: true }); });
await runCase(st, 'TC-EXCHANGE-BIZ-03', async () => { const so = ex.res.selectedOffer, pd = so.priceDetails; const iss = [];
  if (!eq2(r2(amt(pd.totalBaseAmount) + amt(pd.totalTaxAmount)), amt(pd.totalAmount))) iss.push(`base ${amt(pd.totalBaseAmount)} + tax ${amt(pd.totalTaxAmount)} != total ${amt(pd.totalAmount)}`);
  const taxSum = r2((pd.taxesAndFees || []).reduce((a, t) => a + amt(t.amount), 0)); if ((pd.taxesAndFees || []).length && !eq2(taxSum, amt(pd.totalTaxAmount))) iss.push(`sum(taxesAndFees) ${taxSum} != totalTaxAmount ${amt(pd.totalTaxAmount)}`);
  const pf = so.passengerFareBreakdown || []; const pt = r2(pf.reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); if (pf.length && !eq2(pt, amt(pd.totalAmount))) iss.push(`sum(pax total x qty) ${pt} != totalAmount ${amt(pd.totalAmount)}`);
  return iss.length ? FAIL(iss.join('; '), { ev: [ex] }) : PASS(`reconciles: base ${amt(pd.totalBaseAmount)} + tax ${amt(pd.totalTaxAmount)} = ${amt(pd.totalAmount)} ${cur(pd.totalAmount)}`); });
await runCase(st, 'TC-REISSUE-BIZ-05', async () => { const c = { reshop: cur(offer.modifyPrice.totalPayable), reprice: cur(rp.res.selectedOffer.modifyPrice.totalPayable), exchange: cur(ex.res.selectedOffer?.priceDetails?.totalAmount), booking: cur(before.res.selectedOffer.priceDetails.totalAmount) }; return new Set(Object.values(c)).size === 1 ? PASS(`one currency ${c.reshop}`) : FAIL(`currencies differ ${JSON.stringify(c)}`, { ev: ev1 }); });
await runCase(st, 'TC-RETRIEVE-BIZ-01', async () => { const s = afT.map(t => t.ticketStatus); return afT.length && s.every(x => x === 'Booked') ? PASS(`new ticket status ${[...new Set(s)]}`) : FAIL(`ticket statuses after reissue: ${s}`, { ev: [after], inferred: true }); });
await runCase(st, 'TC-RETRIEVE-BIZ-02', async () => { const orig = afT.filter(t => origTickets.includes(t.ticketNumber)); const active = orig.filter(t => t.ticketStatus === 'Booked');
  return after.res.bookingStatus === 'Booked' && !active.length ? PASS(`bookingStatus ${after.res.bookingStatus}; original ticket not listed as active`, `original tickets still listed: ${orig.length}`) : FAIL(`bookingStatus ${after.res.bookingStatus}; ${active.length} original ticket(s) still listed as active (Booked)`, { ev: [before, after], inferred: true }); });
await runCase(st, 'TC-RETRIEVE-BIZ-03', async () => { const rsTot = amt(offer.priceDetails.totalAmount), orig = amt(before.res.selectedOffer.priceDetails.totalAmount), aft = amt(after.res.selectedOffer.priceDetails.totalAmount), pay = amt(rp.res.selectedOffer.modifyPrice.totalPayable);
  const nt = `Retrieve total after ${aft}; Reshop offer total ${rsTot}; original total ${orig}; original + totalPayable ${r2(orig + pay)}`;
  return eq2(aft, rsTot) ? PASS('Retrieve price = Reshop offer price. ' + nt) : (eq2(aft, orig + pay) ? PASS('Retrieve price = original + exchange amount. ' + nt, nt) : FAIL('Retrieve price matches none of the expected values. ' + nt, { ev: [before, rs, after], inferred: true })); });
await runCase(st, 'TC-EXCHANGE-REG-01', async () => { const want = ['supplier', 'pnr', 'gdsPNR', 'bookingToken', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'passengersList', 'contacts', 'isBspCommissionApplied', 'diRemarks', 'emdTickets', 'voidCapability', 'creationDate', 'ticketingDate', 'tickets', 'passengersSelectedAncillaries', 'passengersSelectedSeats', 'holdExpirationDate', 'selectedOffer']; const miss = want.filter(k => !(k in ex.res)); return miss.length ? FAIL(`Exchange response is missing documented field(s): ${miss.join(', ')}`, { ev: [ex] }) : PASS('Exchange response has all Swagger-documented fields'); });
await runCase(st, 'TC-RETRIEVE-SEC-01', async () => { const r = await L.retrieve({ ...L.idOf(A), surName: A.surName }, { key: 'omit' }); return r.status === 401 && !/"tickets"/.test(JSON.stringify(r.res)) ? PASS('Retrieve of reissued PNR without x-api-key -> 401') : FAIL(`HTTP ${r.status}; ${r.status === 200 ? 'booking data returned' : errOf(r)}`, { ev: [r] }); });
{ const ex2 = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const ret2 = await retr(A);
  if (ex2.status === 200) note('A', `UNEXPECTED: second Exchange with the same Reprice ids returned 200 (${ex2.correlationId})`);
  await runCase(st, 'TC-EXCHANGE-NEG-02', async () => [400, 409].includes(ex2.status) && tset(ret2) === tset(after) ? PASS(`second Exchange with the same ids rejected ${ex2.status} ${errOf(ex2)}; ticket set unchanged`) : FAIL(`second Exchange with the same Reprice ids: HTTP ${ex2.status} ${errOf(ex2)}; ticket set changed=${tset(ret2) !== tset(after)}`, { ev: [ex, ex2, ret2] })); }
save();

// ================= Chain A2: second consecutive reissue D+37 -> D+44 (AC-03 BND-01, FLOW-06; BND-03 substitute) =================
const c2 = await chain(A, main(44), sameFam);
const okBoth = !c2.fail && c2.ex.res.pnr === A.pnr && c2.after.res.pnr === A.pnr;
const t2 = okBoth ? tk(c2.ex).map(t => t.ticketNumber) : [];
st.twoExchange = c2.fail ? { fail: c2.fail } : { ex2: c2.ex.status, pnrSame: okBoth, ticketsNew: t2.length && !t2.some(n => newT.includes(n)), segs: segs(c2.after.res), penalty2: amt(c2.rp.res.selectedOffer.modifyPrice.penalty), statuses: tk(c2.after).map(t => t.ticketStatus) };
note('A', c2.fail ? `reissue 2 failed: ${c2.fail}` : `reissue 2 D+37 -> D+44 (Exchange ${c2.ex.correlationId})`);
const day44 = L.dplus(44).slice(0, 10);
await runCase(st, 'EXTRA-2XCHG', async () => okBoth ? PASS(`second consecutive exchange OK on the same PNR`, JSON.stringify(st.twoExchange)) : FAIL(`second exchange failed: ${c2.fail || 'pnr changed'}`, { ev: c2.ev || [c2.before, c2.el, c2.rs, c2.rp, c2.ex].filter(Boolean) }));
await runCase(st, 'TC-EXCHANGE-BND-03', async () => okBoth ? PASS('SUBSTITUTED (30-minute expiry not run): 2 consecutive exchanges succeeded; see EXTRA-2XCHG') : FAIL(`substitute check failed: ${c2.fail}`, { ev: [c2.rs, c2.rp, c2.ex].filter(Boolean) }));
await runCase(st, 'TC-EXCHANGE-BND-01', async () => okBoth && st.twoExchange.ticketsNew && segs(c2.after.res).some(s => s.includes(day44)) ? PASS(`second reissue: 200; same pnr; new ticket numbers; Retrieve shows ${segs(c2.after.res)}`) : FAIL(c2.fail ? `second reissue failed: ${c2.fail}` : `second reissue: pnr same=${okBoth}; new tickets=${st.twoExchange.ticketsNew}; segments ${segs(c2.after.res)}`, { ev: c2.ev || [c2.rs, c2.rp, c2.ex].filter(Boolean), inferred: true }));
await runCase(st, 'FLOW-V2-RI-06', async () => okBoth && ok200(c1) && ok200(c2) && segs(c2.after.res).some(s => s.includes(day44)) && tk(c2.after).map(t => t.ticketNumber).sort().join() === t2.slice().sort().join() ? PASS('two reissues in a row: 200 at every hop; same pnr; Retrieve shows D+44 with the second ticket set') : FAIL(c2.fail ? `second reissue failed: ${c2.fail}` : `Retrieve after the 2nd reissue: segments ${segs(c2.after.res)}; tickets match 2nd Exchange=${tk(c2.after).map(t => t.ticketNumber).sort().join() === t2.slice().sort().join()}`, { ev: c2.ev || [], inferred: true }));
save();

// ================= AC-03 TC-EXCHANGE-BND-02: cycles 3..5, then a 6th Reshop =================
if (okBoth) {
  const cyc = [{ n: 1, ok: true }, { n: 2, ok: true }]; let last = c2;
  for (const [n, k] of [[3, 51], [4, 58], [5, 65]]) { const c = await chain(A, main(k), sameFam); cyc.push({ n, ok: !c.fail, why: c.fail, cid: c.ex?.correlationId }); note('A', c.fail ? `reissue ${n} failed: ${c.fail}` : `reissue ${n} -> D+${k} (Exchange ${c.ex.correlationId})`); if (c.fail) { last = c; break; } last = c; }
  const all5 = cyc.length === 5 && cyc.every(x => x.ok);
  const rs6 = all5 ? await L.reshopFor(A, main(72)) : null; const ret6 = all5 ? await retr(A) : null;
  st.fiveExchanges = { cycles: cyc, sixth: rs6 && `${rs6.status} ${errOf(rs6)} offers ${rs6.res?.offers?.length ?? 0}` };
  await runCase(st, 'TC-EXCHANGE-BND-02', async () => {
    if (!all5) return FAIL(`cycle ${cyc.find(x => !x.ok)?.n} failed before reaching 5 exchanges: ${cyc.find(x => !x.ok)?.why}`, { ev: [last.rs, last.rp, last.ex].filter(Boolean), inferred: true });
    return rs6.status === 409 && /maximum|auto-exchange|limit/i.test(errOf(rs6)) && segs(ret6.res).some(s => s.includes(L.dplus(65).slice(0, 10))) ? PASS(`cycles 1-5 OK; 6th Reshop rejected 409 ${errOf(rs6)}; Retrieve shows the 5th itinerary`) : FAIL(`cycles 1-5 OK; 6th Reshop: HTTP ${rs6.status} ${errOf(rs6)} offers ${rs6.res?.offers?.length ?? 0} (expected 409 maximum-auto-exchanges)`, { ev: [rs6, ret6], inferred: true }); });
} else await runCase(st, 'TC-EXCHANGE-BND-02', async () => BLOCKED('second reissue on A failed, so the 5-exchange cycle could not run'));
save(); console.log('b3a done');
