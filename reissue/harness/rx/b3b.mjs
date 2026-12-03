// Port of block3b: B stale ids + destination change + Void of the reissued ticket; D date+destination with 2-minute gap; F upgrade; G 9 pax.
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2, isCab, cabinOf, famOf, segs, crit, main, MAIN, B_RT, ALT_DEST, ECO, BUS, tk, retr, chain, ok200, failAll, errOf, save, note } from './cfg.mjs';
const eco = (res) => (res.offers || []).find(o => isCab(o, ECO));

// ================= B: stale ids (NEG-05) + destination change (FLOW-04) + void reissued ticket (INT-02, FLOW-07) =================
{ const B = bk('B'); const stale = st.bIds;
  const before = await retr(B); const el = await L.eligibility(L.idOf(B));
  const rs2 = await L.reshopFor(B, [crit(B_RT.o, ALT_DEST, 37)]); const o2 = eco(rs2.res); const rp2 = await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: o2.offerId });
  L.setCase('TC-EXCHANGE-NEG-05'); const exStale = await L.exchange({ responseId: stale.responseId, selectedOfferId: stale.selectedOfferId }); const afterStale = await retr(B);
  if (exStale.status === 200) note('B', `stale Reprice ids (RUH-DXB D+37) were ACCEPTED by Exchange after a newer Reshop (${exStale.correlationId})`);
  await runCase(st, 'TC-EXCHANGE-NEG-05', async () => { if (exStale.status >= 500) return FAIL(`HTTP ${exStale.status} ${errOf(exStale)}`, { ev: [exStale] });
    return exStale.status !== 200 ? PASS(`stale repriced ids rejected ${exStale.status} ${errOf(exStale)} after a newer Reshop; booking unchanged`) : PASS(`stale repriced ids ACCEPTED (200): the older Reprice itinerary was issued (${segs(afterStale.res)})`, 'case allows either behaviour; stale ids are not invalidated by a newer Reshop'); });
  let c;
  if (exStale.status === 200) c = await chain(B, [crit(B_RT.o, ALT_DEST, 37)], eco);
  else { const ex = await L.exchange({ responseId: rp2.res.responseId, selectedOfferId: rp2.res.selectedOffer.offerId }); const after = ex.status === 200 ? await retr(B) : null; c = ex.status === 200 ? { before, el, rs: rs2, offer: o2, rp: rp2, ex, after, ev: [before, el, rs2, rp2, ex, after] } : { before, el, rs: rs2, rp: rp2, ex, fail: `Exchange HTTP ${ex.status} ${errOf(ex)}` }; }
  if (c.fail) { await failAll(['FLOW-V2-RI-04', 'TC-EXCHANGE-INT-02', 'FLOW-V2-RI-07'], c); note('B', `destination change failed: ${c.fail}`); }
  else {
    note('B', `reissue: destination change ${B_RT.o}-${B_RT.d} -> ${B_RT.o}-${ALT_DEST} D+37 (Exchange ${c.ex.correlationId})`);
    const dest = segs(c.after.res);
    await runCase(st, 'FLOW-V2-RI-04', async () => ok200(c) && c.ex.res.pnr === B.pnr && dest.every(s => new RegExp(`-${ALT_DEST} `).test(s)) ? PASS(`destination change completes: Retrieve shows ${dest}; same pnr; ${tk(c.ex).length} new ticket(s)`) : FAIL(`destination change: statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}; Retrieve segments ${dest}; pnr same=${c.ex.res.pnr === B.pnr}`, { ev: c.ev }));
    L.setCase('TC-EXCHANGE-INT-02');
    const retB = await retr(B); const vt = tk(retB).filter(t => t.ticketStatus !== 'Voided').map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode }));
    const v = await L.voidTickets({ ...L.idOf(B), surName: B.surName, voidTickets: vt }); const retV = await retr(B);
    const voidOk = v.status === 200 && (retV.status === 409 || (tk(retV).length && tk(retV).every(t => t.ticketStatus === 'Voided')));
    B.voided = voidOk; B.voidCid = v.correlationId; B.voidNote = voidOk ? '(reissued ticket voided as part of TC-EXCHANGE-INT-02)' : `(Void ${v.status} ${errOf(v).slice(0, 60)})`; B.tickets = tk(retV).map(t => ({ n: t.ticketNumber, s: t.ticketStatus })); B.bookingStatus = retV.status === 409 ? `Retrieve 409 ${errOf(retV).slice(0, 40)}` : retV.res?.bookingStatus;
    note('B', `Void of reissued ticket(s) with voidTickets = the ${vt.length} ticket(s) Retrieve lists: HTTP ${v.status} ${v.status === 200 ? '' : errOf(v).slice(0, 80)}`);
    const detail = `voidCapability on reissued booking: ${retB.res.voidCapability}; Void (voidTickets = the ${vt.length} current ticket(s) from Retrieve) HTTP ${v.status} ${v.status !== 200 ? errOf(v) : ''}; Retrieve after: HTTP ${retV.status} ${retV.status === 200 ? 'ticket statuses ' + tk(retV).map(t => t.ticketStatus) + ', bookingStatus ' + retV.res.bookingStatus : errOf(retV)}`;
    await runCase(st, 'TC-EXCHANGE-INT-02', async () => voidOk ? PASS('reissued ticket voided. ' + detail) : FAIL(detail, { ev: [retB, v, retV] }));
    await runCase(st, 'FLOW-V2-RI-07', async () => voidOk ? PASS('reissue followed by Void completes; no active ticket. ' + detail) : FAIL(detail, { ev: [...c.ev, v, retV] }));
    st.obsVoidCapability = { before: c.before.res.voidCapability, afterReissue: retB.res.voidCapability, exchangeResponse: c.ex.res.voidCapability ?? '(absent)' };
  } save(); }

// ================= D: combined date + destination, 2-minute gap between Reprice and Exchange =================
{ const D = bk('D'); const c = await chain(D, [crit(MAIN.o, ALT_DEST, 40)], eco, { delay: 120000 });
  if (c.fail) { await failAll(['FLOW-V2-RI-08'], c); note('D', `combined change failed: ${c.fail}`); }
  else { note('D', `reissue: ${MAIN.o}-${MAIN.d} D+30 -> ${MAIN.o}-${ALT_DEST} D+40 after a 120 s wait (Exchange ${c.ex.correlationId})`); const ss = segs(c.after.res);
    await runCase(st, 'FLOW-V2-RI-08', async () => ok200(c) && c.ex.res.pnr === D.pnr && ss.every(s => s.includes(`-${ALT_DEST} `) && s.includes(L.dplus(40).slice(0, 10))) && tk(c.after).length === 2 ? PASS(`combined date+destination change completes after a 2-minute gap: ${ss}; 2 tickets`) : FAIL(`segments ${ss}; tickets ${tk(c.after).length}; statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}`, { ev: c.ev }));
    st.obsGap = { seconds: 120, exchange: c.ex.status }; } save(); }

// ================= F: Economy -> Business upgrade, 2 ADT =================
{ const F = bk('F'); const c = await chain(F, main(37), (res) => (res.offers || []).find(o => isCab(o, BUS)));
  if (c.fail) { await failAll(['FLOW-V2-RI-05', 'TC-REISSUE-BIZ-06', 'TC-EXCHANGE-BIZ-04', 'TC-RETRIEVE-BIZ-04'], c); note('F', `upgrade failed: ${c.fail}`); }
  else { note('F', `reissue: Economy -> Business upgrade D+37 (Exchange ${c.ex.correlationId})`); const aft = c.after.res; const cab = cabinOf(aft.selectedOffer); const mp = c.rp.res.selectedOffer.modifyPrice; const nT = tk(c.ex).map(t => t.ticketNumber);
    await runCase(st, 'FLOW-V2-RI-05', async () => ok200(c) && c.ex.res.pnr === F.pnr && cab === BUS ? PASS(`Economy->Business completes; Retrieve cabin ${cab}/${famOf(aft, aft.selectedOffer)}; ${nT.length} tickets`) : FAIL(`cabin after ${cab}; statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}`, { ev: c.ev }));
    await runCase(st, 'TC-REISSUE-BIZ-06', async () => cab === BUS && amt(mp.baseDifference) > 0 ? PASS(`Retrieve shows ${cab}; baseDifference ${amt(mp.baseDifference)} in the reissue amount (totalPayable ${amt(mp.totalPayable)} ${cur(mp.totalPayable)})`) : FAIL(`cabin ${cab}; baseDifference ${amt(mp.baseDifference)}`, { ev: c.ev, inferred: true }));
    await runCase(st, 'TC-EXCHANGE-BIZ-04', async () => { const so = c.ex.res.selectedOffer, m = so.modifyPrice; const pfSum = r2((so.passengerFareBreakdown || []).reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); const pay = amt(mp.totalPayable); const iss = [];
      if (!m || !eq2(amt(m.totalPayable), pay)) iss.push(`Exchange modifyPrice.totalPayable ${m && amt(m.totalPayable)} != Reprice ${pay}`); if (!eq2(pfSum, amt(so.priceDetails.totalAmount))) iss.push(`sum(pax x qty) ${pfSum} != priceDetails.totalAmount ${amt(so.priceDetails.totalAmount)}`); if (nT.length !== 2 || new Set(nT).size !== 2) iss.push(`${nT.length} tickets (expected 2 distinct)`);
      return iss.length ? FAIL(iss.join('; '), { ev: [c.rp, c.ex] }) : PASS(`2 ADT: Exchange totalAmount ${amt(so.priceDetails.totalAmount)} = sum(pax x qty); modifyPrice.totalPayable ${pay} = Reprice; 2 tickets`); });
    await runCase(st, 'TC-RETRIEVE-BIZ-04', async () => { const so = aft.selectedOffer, pd = so.priceDetails; const iss = []; const pf = so.passengerFareBreakdown || [];
      for (const p of pf) { const ts = r2((p.taxesAndFees || []).reduce((a, t) => a + amt(t.amount), 0)); if ((p.taxesAndFees || []).length && !eq2(ts, amt(p.paxTotalTaxAmount))) iss.push(`${p.passengerTypeCode}: taxes ${ts} != paxTotalTaxAmount ${amt(p.paxTotalTaxAmount)}`); if (!eq2(r2(amt(p.paxBaseAmount) + amt(p.paxTotalTaxAmount)), amt(p.paxTotalAmount))) iss.push(`${p.passengerTypeCode}: base+tax != total`); }
      const tot = r2(pf.reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); if (!eq2(tot, amt(pd.totalAmount))) iss.push(`sum(pax x qty) ${tot} != totalAmount ${amt(pd.totalAmount)}`); if (!eq2(r2(amt(pd.totalBaseAmount) + amt(pd.totalTaxAmount)), amt(pd.totalAmount))) iss.push('base+tax != total');
      return iss.length ? FAIL(iss.join('; '), { ev: [c.after] }) : PASS(`Retrieve breakdown reconciles after upgrade (total ${amt(pd.totalAmount)} ${cur(pd.totalAmount)})`); }); } save(); }

// ================= G: 9 passengers =================
{ const G = bk('G'); const c = await chain(G, main(37), eco);
  if (c.fail) { await failAll(['TC-RESHOP-BND-10'], c); note('G', `9-pax exchange failed: ${c.fail}`); }
  else { note('G', `reissue: 9 pax D+30 -> D+37 (Exchange ${c.ex.correlationId}, ${Math.round(c.ex.ms / 1000)} s)`); const nT = tk(c.ex), aT = tk(c.after); const ss = segs(c.after.res);
    await runCase(st, 'TC-RESHOP-BND-10', async () => ok200(c) && nT.length === 9 && aT.length === 9 && ss.every(s => s.includes(L.dplus(37).slice(0, 10))) ? PASS(`9 pax: 200 at each step; 9 tickets after Exchange on D+37 (Exchange took ${Math.round(c.ex.ms / 1000)} s)`) : FAIL(`tickets Exchange ${nT.length}, Retrieve ${aT.length}; segments ${ss}; statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}`, { ev: c.ev })); } save(); }
console.log('b3b done');
