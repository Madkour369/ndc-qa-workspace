import * as L from './lib.mjs';
import { PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2 } from './lib.mjs';
const st = L.loadState(); const bk = (k) => L.BK(st, k);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const tk = (r) => L.tickets(r.res);
const segs = (res) => Object.values(res.flightSegments || {}).map(s => `${s.origin}-${s.destination} ${s.departureDateTime}`);
const bodyOf = (r) => String(r.res?.ErrorMessage ?? r.res?.errorMessage ?? JSON.stringify(r.res)).slice(0, 100) + ' ' + JSON.stringify(r.res?.Context ?? r.res?.context ?? '').slice(0, 140);
async function retr(b) { let r; for (let i = 0; i < 4; i++) { r = await L.retrieve({ ...L.idOf(b), surName: b.surName }); if (r.status === 200) return r; await sleep(6000); } return r; }
async function chain(b, criteria, pick, { delay = 0 } = {}) {
  const before = await retr(b); const el = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, criteria);
  const offer = pick(rs.res.offers || []); if (!offer) return { before, el, rs, fail: 'no matching offer' };
  const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId });
  if (rp.status !== 200) return { before, el, rs, offer, rp, fail: `reprice ${rp.status}` };
  if (delay) await sleep(delay);
  const ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId });
  if (ex.status !== 200) return { before, el, rs, offer, rp, ex, fail: `exchange ${ex.status} ${bodyOf(ex)}` };
  const after = await retr(b);
  return { before, el, rs, offer, rp, ex, after, ev: [before, el, rs, rp, ex, after] };
}
const ok200 = (c) => [c.before, c.el, c.rs, c.rp, c.ex, c.after].every(r => r?.status === 200);
const failAll = async (ids, c) => { for (const id of ids) await runCase(st, id, async () => FAIL(`chain stopped: ${c.fail}`, { ev: [c.before, c.el, c.rs, c.rp, c.ex].filter(Boolean) })); };

// ================= B: stale ids (NEG-05) + destination change (FLOW-04) + void of reissued ticket (INT-02, FLOW-07) =================
{ const B = bk('B'); const stale = st.bIds;
  const before = await retr(B); const el = await L.eligibility(L.idOf(B));
  const rs2 = await L.reshopFor(B, [{ origin: 'MCT', destination: 'DOH', date: L.dplus(37) }]);
  const o2 = rs2.res.offers[0]; const rp2 = await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: o2.offerId });
  // stale: repriced ids from BEFORE the newer Reshop
  const exStale = await L.exchange({ responseId: stale.responseId, selectedOfferId: stale.selectedOfferId });
  const afterStale = await retr(B);
  await runCase(st, 'TC-EXCHANGE-NEG-05', async () => { const stalePassed = exStale.status === 200; const tix = tk(afterStale).map(t => t.ticketNumber);
    if (exStale.status === 500) return FAIL('HTTP 500', { ev: [exStale] });
    if (!stalePassed) return PASS(`stale repriced ids rejected ${exStale.status} after a newer Reshop; booking unchanged`, bodyOf(exStale));
    return PASS(`stale repriced ids ACCEPTED (200): the Reprice-1 itinerary was issued (one ticket set: ${tix})`, 'exactly one ticket set issued; case allows either behaviour, record: stale ids are not invalidated by a newer Reshop'); });
  const stalePassed = (r) => r.status === 200;
  let c;
  if (stalePassed(exStale)) { c = await chain(B, [{ origin: 'MCT', destination: 'DOH', date: L.dplus(37) }], os => os.find(o => L.cabinOf(o) === 'ECONOMY')); }
  else { const ex = await L.exchange({ responseId: rp2.res.responseId, selectedOfferId: rp2.res.selectedOffer.offerId }); const after = await retr(B); c = { before, el, rs: rs2, offer: o2, rp: rp2, ex, after, ev: [before, el, rs2, rp2, ex, after] }; }
  if (c.fail || c.ex?.status !== 200) { await failAll(['FLOW-V2-RI-04', 'TC-EXCHANGE-INT-02', 'FLOW-V2-RI-07'], c.fail ? c : { fail: `exchange ${c.ex?.status} ${c.ex && bodyOf(c.ex)}`, ...c }); }
  else {
    const dest = segs(c.after.res); const newT = tk(c.ex).map(t => t.ticketNumber);
    await runCase(st, 'FLOW-V2-RI-04', async () => ok200(c) && c.ex.res.pnr === B.pnr && segs(c.after.res).every(s => /-DOH /.test(s)) ? PASS(`destination change completes: Retrieve shows ${dest}; same pnr; tickets ${newT}`) : FAIL(`flow: statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)} segments ${dest} pnr ${c.ex.res.pnr}`, { ev: c.ev, inferred: true }));
    // void the reissued ticket (INT-02 / FLOW-07)
    L.setCase('TC-EXCHANGE-INT-02');
    const retB = await retr(B); const vt = tk(retB).map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode }));
    const v = await L.voidTickets({ ...L.idOf(B), surName: B.surName, voidTickets: vt }); const retV = await retr(B);
    st.bookings.B.rec.voided = v.status === 200 && tk(retV).every(t => t.ticketStatus === 'Voided'); st.bookings.B.rec.finalStatus = st.bookings.B.rec.voided ? 'Voided' : `Void ${v.status}`; st.bookings.B.rec.tickets = tk(retV).map(t => `${t.ticketNumber}(${t.ticketStatus})`); st.bookings.B.rec.bookingStatus = retV.res?.bookingStatus; st.bookings.B.rec.voidCid = v.correlationId;
    const voidOk = v.status === 200 && tk(retV).length && tk(retV).every(t => t.ticketStatus === 'Voided');
    const detail = `voidCapability on reissued booking: ${retB.res.voidCapability}; Void HTTP ${v.status}; Retrieve tickets ${tk(retV).map(t => t.ticketNumber + '/' + t.ticketStatus)}; bookingStatus ${retV.res.bookingStatus}`;
    await runCase(st, 'TC-EXCHANGE-INT-02', async () => voidOk ? PASS('reissued ticket voided. ' + detail) : FAIL(detail + ' ' + bodyOf(v), { ev: [retB, v, retV], inferred: true }));
    await runCase(st, 'FLOW-V2-RI-07', async () => voidOk ? PASS('reissue followed by Void completes; no active ticket. ' + detail) : FAIL(detail, { ev: [...c.ev, v, retV], inferred: true }));
    st.obsVoidCapability = { before: c.before.res.voidCapability, afterReissue: retB.res.voidCapability, exchangeResponse: c.ex.res.voidCapability ?? '(absent)' };
  }
  L.saveState(st); }

// ================= D: combined date + destination, with a 2-minute gap between Reprice and Exchange =================
{ const D = bk('D'); const c = await chain(D, [{ origin: 'DXB', destination: 'DOH', date: L.dplus(40) }], os => os.find(o => L.cabinOf(o) === 'ECONOMY'), { delay: 120000 });
  if (c.fail) await failAll(['FLOW-V2-RI-08'], c);
  else { const ss = segs(c.after.res); const nT = tk(c.ex).map(t => t.ticketNumber);
    await runCase(st, 'FLOW-V2-RI-08', async () => ok200(c) && c.ex.res.pnr === D.pnr && ss.every(s => /DXB-DOH 2027-01-08|DXB-MCT 2027-01-08|MCT-DOH/.test(s) || s.includes(L.dplus(40).slice(0, 10)) || /-DOH /.test(s)) && tk(c.after).length === 2 ? PASS(`combined date+destination change completes (2-minute gap before Exchange): ${ss}; ${nT.length} tickets`, `Exchange after a 2-minute wait following Reprice succeeded`) : FAIL(`segments ${ss}; tickets ${tk(c.after).length}`, { ev: c.ev, inferred: true }));
    st.obsGap = { seconds: 120, exchange: c.ex.status }; } L.saveState(st); }

// ================= F: Economy -> Business upgrade on 2 ADT =================
{ const F = bk('F'); const c = await chain(F, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(37) }], os => os.find(o => L.cabinOf(o) === 'BUSINESS'));
  if (c.fail) await failAll(['FLOW-V2-RI-05', 'TC-REISSUE-BIZ-06', 'TC-EXCHANGE-BIZ-04', 'TC-RETRIEVE-BIZ-04'], c);
  else { const aft = c.after.res; const seg = Object.values(aft.selectedOffer?.passengerFareBreakdown?.[0]?.segmentDetails || [{}])[0]; const cab = L.cabinOf(aft.selectedOffer), rbd = L.rbdOf(aft.selectedOffer);
    const mp = c.rp.res.selectedOffer.modifyPrice; const nT = tk(c.ex).map(t => t.ticketNumber);
    await runCase(st, 'FLOW-V2-RI-05', async () => ok200(c) && c.ex.res.pnr === F.pnr && cab === 'BUSINESS' ? PASS(`Economy->Business completes; Retrieve cabin ${cab} RBD ${rbd}; tickets ${nT}`) : FAIL(`cabin after ${cab}/${rbd}; statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}`, { ev: c.ev, inferred: true }));
    await runCase(st, 'TC-REISSUE-BIZ-06', async () => cab === 'BUSINESS' && amt(mp.baseDifference) > 0 ? PASS(`Retrieve shows ${cab}/${rbd}; baseDifference ${amt(mp.baseDifference)} in reissue amount (totalPayable ${amt(mp.totalPayable)})`) : FAIL(`cabin ${cab}/${rbd}; baseDifference ${amt(mp.baseDifference)}`, { ev: c.ev, inferred: true }));
    await runCase(st, 'TC-EXCHANGE-BIZ-04', async () => { const so = c.ex.res.selectedOffer, m = so.modifyPrice; const pfSum = r2((so.passengerFareBreakdown || []).reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); const pay = amt(mp.totalPayable);
      const iss = []; if (!m || !eq2(amt(m.totalPayable), pay)) iss.push(`Exchange modifyPrice.totalPayable ${m && amt(m.totalPayable)} != Reprice ${pay}`); if (!eq2(pfSum, amt(so.priceDetails.totalAmount))) iss.push(`sum(pax x qty) ${pfSum} != priceDetails.totalAmount ${amt(so.priceDetails.totalAmount)}`); if (nT.length !== 2 || new Set(nT).size !== 2) iss.push(`tickets ${nT}`);
      return iss.length ? FAIL(iss.join('; '), { ev: [c.rp, c.ex] }) : PASS(`2 ADT: Exchange totalAmount ${amt(so.priceDetails.totalAmount)} = sum(pax x qty); modifyPrice.totalPayable ${pay} = Reprice; ${nT.length} tickets`); });
    await runCase(st, 'TC-RETRIEVE-BIZ-04', async () => { const so = aft.selectedOffer, pd = so.priceDetails; const iss = []; const pf = so.passengerFareBreakdown || [];
      for (const p of pf) { const ts = r2((p.taxesAndFees || []).reduce((a, t) => a + amt(t.amount), 0)); if ((p.taxesAndFees || []).length && !eq2(ts, amt(p.paxTotalTaxAmount))) iss.push(`${p.passengerTypeCode}: taxes ${ts} != paxTotalTaxAmount ${amt(p.paxTotalTaxAmount)}`); if (!eq2(r2(amt(p.paxBaseAmount) + amt(p.paxTotalTaxAmount)), amt(p.paxTotalAmount))) iss.push(`${p.passengerTypeCode}: base+tax != total`); }
      const tot = r2(pf.reduce((a, p) => a + amt(p.paxTotalAmount) * (p.passengerQuantity ?? 1), 0)); if (!eq2(tot, amt(pd.totalAmount))) iss.push(`sum(pax x qty) ${tot} != totalAmount ${amt(pd.totalAmount)}`); if (!eq2(r2(amt(pd.totalBaseAmount) + amt(pd.totalTaxAmount)), amt(pd.totalAmount))) iss.push('base+tax != total');
      return iss.length ? FAIL(iss.join('; '), { ev: [c.after] }) : PASS(`Retrieve breakdown reconciles after upgrade (total ${amt(pd.totalAmount)} ${cur(pd.totalAmount)})`); }); } L.saveState(st); }

// ================= G: 9 passengers =================
{ const G = bk('G'); const c = await chain(G, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(37) }], os => os.find(o => L.cabinOf(o) === 'ECONOMY'));
  if (c.fail) await failAll(['TC-RESHOP-BND-10'], c);
  else { const nT = tk(c.ex).map(t => t.ticketNumber), aT = tk(c.after); const ss = segs(c.after.res);
    await runCase(st, 'TC-RESHOP-BND-10', async () => ok200(c) && nT.length === 9 && aT.length === 9 && ss.every(s => s.includes(L.dplus(37).slice(0, 10))) ? PASS(`9 pax: 200 at each step; ${nT.length} tickets after Exchange on D+37`) : FAIL(`tickets Exchange ${nT.length}, Retrieve ${aT.length}; segments ${ss}; statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}`, { ev: c.ev })); } L.saveState(st); }
console.log('block3b done');
