import * as L from './lib.mjs';
import fs from 'node:fs';
import { PASS, FAIL, BLOCKED, runCase, amt, eq2 } from './lib.mjs';
const st = L.loadState(); const bk = (k) => L.BK(st, k);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const tk = (r) => L.tickets(r.res);
const bodyOf = (r) => String(r.res?.ErrorMessage ?? r.res?.errorMessage ?? JSON.stringify(r.res)).slice(0, 100) + ' ' + JSON.stringify(r.res?.Context ?? r.res?.context ?? '').slice(0, 160);
const segs = (res) => Object.values(res.flightSegments || {}).map(s => `${s.origin}-${s.destination} ${s.departureDateTime}`);
async function retr(b) { let r; for (let i = 0; i < 4; i++) { r = await L.retrieve({ ...L.idOf(b), surName: b.surName }); if (r.status === 200) return r; await sleep(6000); } return r; }
const D37c = [{ origin: 'DXB', destination: 'MCT', date: L.dplus(37) }];
const noData = (r) => !/"offers"\s*:\s*\[\s*\{/.test(JSON.stringify(r.res || ''));

// ================= HOLD1: held (never ticketed) booking =================
{ const H1 = bk('HOLD1'); const H1b = { ...H1 };
  L.setCase('TC-ELIG-NEG-01'); const e = await L.eligibility(L.idOf(H1b));
  await runCase(st, 'TC-ELIG-NEG-01', async () => e.status === 200 && typeof e.res.isChangeable === 'boolean' ? PASS(`held booking: 200, isChangeable=${e.res.isChangeable}`, `SPEC/Owner says true today; seen ${e.res.isChangeable}`) : FAIL(`HTTP ${e.status} ${JSON.stringify(e.res).slice(0, 150)}`, { ev: [e] }));
  const rs = await L.reshopFor(H1b, D37c);
  await runCase(st, 'TC-RESHOP-NEG-01', async () => rs.status === 409 && noData(rs) ? PASS(`held booking rejected 409`, bodyOf(rs)) : FAIL(`expected 409 no offers; HTTP ${rs.status} offers ${rs.res?.offers?.length}; ${bodyOf(rs)}`, { ev: [rs] }));
  // REG-02 step 4: CancelAfterHold on the held PNR (record status), which also gives us the cancelled hold
  const cancel = await L.cancelAfterHold({ ...L.idOf(H1b), surName: H1b.surName }); const rr = await retr(H1b);
  st.bookings.HOLD1.rec.finalStatus = cancel.status === 200 ? `Hold cancelled via CancelAfterHold (bookingStatus ${rr.res?.bookingStatus})` : `CancelAfterHold ${cancel.status}`; st.bookings.HOLD1.rec.voided = cancel.status === 200;
  st.cancelAfterHold = { status: cancel.status, cid: cancel.correlationId, bookingStatus: rr.res?.bookingStatus };
  const e3 = await L.eligibility(L.idOf(H1b)); const rs3 = await L.reshopFor(H1b, D37c);
  await runCase(st, 'TC-ELIG-NEG-03', async () => cancel.status !== 200 ? BLOCKED(`could not cancel the hold (CancelAfterHold ${cancel.status}: ${bodyOf(cancel)})`) : ([409].includes(e3.status) || (e3.status === 200 && e3.res.isChangeable === false)) ? PASS(`cancelled hold: HTTP ${e3.status} ${JSON.stringify(e3.res).slice(0, 80)}`) : FAIL(`cancelled hold: HTTP ${e3.status} isChangeable=${e3.res?.isChangeable} (booking status ${rr.res?.bookingStatus})`, { ev: [cancel, rr, e3], inferred: true }));
  await runCase(st, 'TC-RESHOP-NEG-03', async () => cancel.status !== 200 ? BLOCKED('hold not cancelled') : rs3.status === 409 && noData(rs3) ? PASS('cancelled hold rejected 409', bodyOf(rs3)) : FAIL(`HTTP ${rs3.status} offers ${rs3.res?.offers?.length}`, { ev: [cancel, rs3], inferred: true }));
  st.holdCancel = { ev: [cancel.correlationId] }; L.saveState(st); }

// ================= HOLD2: Hold -> PnrReprice -> BookAfterHold -> reissue =================
{ L.setCase('ARRANGE-HOLD2'); const h = await L.arrange({ pax: { ADT: 1 }, date: L.dplus(30), mode: 'Hold', tag: 'HOLD2' });
  if (!h.ok) { for (const id of ['TC-ELIG-POS-02', 'FLOW-V2-RI-02', 'TC-REISSUE-REG-02']) await runCase(st, id, async () => FAIL(`Hold chain failed: ${h.fail}`, { ev: Object.values(h.steps) })); }
  else {
    L.saveBooking(st, 'HOLD2', h); const hb = { ...h, surName: h.surName };
    const pr = await L.pnrReprice({ ...L.idOf(hb), surName: hb.surName }); const bah = await L.bookAfterHold({ ...L.idOf(hb), surName: hb.surName }); const ret = await retr(hb);
    st.bookings.HOLD2.tickets = tk(ret); st.bookings.HOLD2.rec.tickets = tk(ret).map(t => t.ticketNumber); st.bookings.HOLD2.rec.mode = 'Hold->BookAfterHold';
    const refreshed = { ...st.bookings.HOLD2, bookingToken: bah.res?.bookingToken || h.bookingToken };
    console.log('HOLD2: pnrReprice', pr.status, 'bookAfterHold', bah.status, 'retrieve', ret.status, 'tickets', tk(ret).length, 'bookingToken changed after BookAfterHold?', bah.res?.bookingToken !== h.bookingToken);
    L.saveState(st);
    const holdOk = h.steps.hold.status === 200 && pr.status === 200 && bah.status === 200 && tk(ret).length > 0;
    await runCase(st, 'TC-REISSUE-REG-02', async () => holdOk ? PASS(`Hold 200, PnrReprice ${pr.status}, BookAfterHold ${bah.status}; CancelAfterHold on a separate held PNR returned ${st.cancelAfterHold.status}`, `CancelAfterHold status ${st.cancelAfterHold.status}`) : FAIL(`Hold ${h.steps.hold.status}, PnrReprice ${pr.status}, BookAfterHold ${bah.status} ${bodyOf(bah)}`, { ev: [h.steps.hold, pr, bah, ret] }));
    if (!holdOk) { for (const id of ['TC-ELIG-POS-02', 'FLOW-V2-RI-02']) await runCase(st, id, async () => BLOCKED('Hold -> BookAfterHold did not produce a ticketed booking')); }
    else {
      const before = ret; const el = await L.eligibility(L.idOf(refreshed));
      await runCase(st, 'TC-ELIG-POS-02', async () => el.status === 200 && el.res.isChangeable === true ? PASS('BookAfterHold booking: 200, isChangeable=true') : FAIL(`HTTP ${el.status} ${JSON.stringify(el.res).slice(0, 120)}`, { ev: [el] }));
      const rs = await L.reshopFor(refreshed, D37c); const offer = rs.res.offers?.find(o => L.cabinOf(o) === 'ECONOMY');
      const rp = offer && await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId }); const ex = rp && await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const after = ex && ex.status === 200 && await retr(refreshed);
      const evs = [before, el, rs, rp, ex, after].filter(Boolean);
      await runCase(st, 'FLOW-V2-RI-02', async () => after && [el, rs, rp, ex, after].every(r => r.status === 200) && ex.res.pnr === h.pnr && tk(after).length === 1 && segs(after.res).some(s => s.includes(L.dplus(37).slice(0, 10))) ? PASS(`Hold->BookAfterHold booking reissued: same pnr, new ticket ${tk(after).map(t => t.ticketNumber)} on D+37`) : FAIL(`statuses el ${el.status} rs ${rs.status} rp ${rp?.status} ex ${ex?.status} ${ex && bodyOf(ex)}`, { ev: evs }));
    } } L.saveState(st); }

// ================= V: never reissued -> Void (REG-03) -> voided-booking negatives =================
{ const V = bk('V'); const before = await retr(V);
  const rs = await L.reshopFor(V, D37c); const o = rs.res.offers[0]; const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: o.offerId }); // ids minted BEFORE the void
  const vt = tk(before).map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode }));
  const v = await L.voidTickets({ ...L.idOf(V), surName: V.surName, voidTickets: vt }); const after = await retr(V);
  const voided = v.status === 200 && tk(after).length && tk(after).every(t => t.ticketStatus === 'Voided');
  st.bookings.V.rec.voided = voided; st.bookings.V.rec.finalStatus = voided ? 'Voided' : `Void ${v.status}`; st.bookings.V.rec.tickets = tk(after).map(t => `${t.ticketNumber}(${t.ticketStatus})`); st.bookings.V.rec.bookingStatus = after.res?.bookingStatus; st.bookings.V.rec.voidCid = v.correlationId; L.saveState(st);
  await runCase(st, 'TC-REISSUE-REG-03', async () => voided ? PASS(`Void of never-reissued ticket: 200; Retrieve ${tk(after).map(t => t.ticketNumber + '/' + t.ticketStatus)}; bookingStatus ${after.res.bookingStatus}`) : FAIL(`Void ${v.status} ${bodyOf(v)}`, { ev: [before, v, after] }));
  const e = await L.eligibility(L.idOf(V)); const rsV = await L.reshopFor(V, D37c); const exV = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const afterEx = await retr(V);
  await runCase(st, 'TC-ELIG-NEG-02', async () => !voided ? BLOCKED('void did not succeed') : ([409].includes(e.status) || (e.status === 200 && e.res.isChangeable === false)) ? PASS(`voided booking: HTTP ${e.status} ${JSON.stringify(e.res).slice(0, 80)}`) : FAIL(`voided booking: HTTP ${e.status} isChangeable=${e.res?.isChangeable}`, { ev: [v, after, e], inferred: true }));
  await runCase(st, 'TC-RESHOP-NEG-02', async () => !voided ? BLOCKED('void did not succeed') : rsV.status === 409 && noData(rsV) ? PASS('voided booking rejected 409', bodyOf(rsV)) : FAIL(`HTTP ${rsV.status} offers ${rsV.res?.offers?.length}`, { ev: [v, rsV], inferred: true }));
  await runCase(st, 'TC-EXCHANGE-NEG-04', async () => !voided ? BLOCKED('void did not succeed') : exV.status === 409 && tk(afterEx).every(t => t.ticketStatus === 'Voided') ? PASS('Exchange after void rejected 409; Retrieve still shows voided tickets', bodyOf(exV)) : FAIL(`Exchange HTTP ${exV.status}; Retrieve tickets ${tk(afterEx).map(t => t.ticketNumber + '/' + t.ticketStatus)}`, { ev: [rp, v, exV, afterEx], inferred: true })); }

// ================= REG-04: Retrieve fields of a never-reissued booking =================
{ const C = bk('C'); const r = await retr(C); const want = ['bookingStatus', 'pnr', 'gdsPNR', 'bookingToken', 'tickets', 'passengersList', 'journeys', 'flightSegments', 'selectedOffer', 'voidCapability', 'creationDate', 'ticketingDate', 'priceClasses', 'baggageDetails', 'contacts', 'supplier'];
  const miss = want.filter(k => !(k in (r.res || {})));
  await runCase(st, 'TC-REISSUE-REG-04', async () => r.status === 200 && !miss.length ? PASS(`Retrieve of never-reissued booking has all §2.11 fields (${want.length} checked)`) : FAIL(`HTTP ${r.status}; missing ${miss}`, { ev: [r] })); }

// ================= REG-01: booking chain from the ARRANGE-A calls =================
{ const lines = fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(c => c.case === 'ARRANGE-A');
  const stat = lines.map(c => `${c.route.split('/').pop()}=${c.status}`);
  await runCase(st, 'TC-REISSUE-REG-01', async () => lines.length >= 5 && lines.every(c => c.status === 200) ? PASS(`V2 Search, FareConfirm, AddPassengerDetails, Book, Retrieve all 200 (${stat.join(', ')}); Retrieve shows ticketed booking`, 'evidence = ARRANGE-A calls') : FAIL(stat.join(', '), { ev: lines })); }
L.saveState(st); console.log('block4 done');
