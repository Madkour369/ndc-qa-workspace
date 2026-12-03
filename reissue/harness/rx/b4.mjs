// Port of block4: HOLD1 negatives + CancelAfterHold; HOLD2 Hold -> PnrReprice -> BookAfterHold -> reissue; V void regression + voided negatives; REG-04; REG-01.
import fs from 'node:fs';
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, isCab, segs, main, ECO, tk, retr, book, errOf, noData, save, note } from './cfg.mjs';
const eco = (res) => (res.offers || []).find(o => isCab(o, ECO));

// ================= HOLD1: held, never ticketed =================
{ const H1 = bk('HOLD1');
  L.setCase('TC-ELIG-NEG-01'); const e = await L.eligibility(L.idOf(H1));
  await runCase(st, 'TC-ELIG-NEG-01', async () => e.status === 200 && typeof e.res.isChangeable === 'boolean' ? PASS(`held booking: 200, isChangeable=${e.res.isChangeable}`, `owner decision: Eligibility returns true today; seen ${e.res.isChangeable}`) : ([409, 400].includes(e.status) ? PASS(`held booking rejected ${e.status} ${errOf(e)}`) : FAIL(`HTTP ${e.status} ${errOf(e)}`, { ev: [e] })));
  L.setCase('TC-RESHOP-NEG-01'); const rs = await L.reshopFor(H1, main(37));
  await runCase(st, 'TC-RESHOP-NEG-01', async () => rs.status === 409 && noData(rs) ? PASS(`held booking rejected 409 ${errOf(rs)}`) : FAIL(`held (unticketed) booking: expected 409 and no offers; got HTTP ${rs.status} ${errOf(rs)} offers ${rs.res?.offers?.length ?? 0}`, { ev: [rs] }));
  L.setCase('CANCEL-HOLD1'); const cancel = await L.cancelAfterHold({ ...L.idOf(H1), surName: H1.surName }); const rr = await retr(H1);
  H1.voided = cancel.status === 200; H1.voidCid = cancel.correlationId; H1.voidNote = cancel.status === 200 ? '(hold cancelled via CancelAfterHold)' : `(CancelAfterHold ${cancel.status})`; H1.bookingStatus = rr.status === 200 ? rr.res.bookingStatus : `Retrieve ${rr.status}`;
  note('HOLD1', `CancelAfterHold HTTP ${cancel.status}; Retrieve ${rr.status} ${rr.res?.bookingStatus ?? errOf(rr).slice(0, 60)}`);
  st.cancelAfterHold = { status: cancel.status, cid: cancel.correlationId, bookingStatus: rr.res?.bookingStatus };
  L.setCase('TC-ELIG-NEG-03'); const e3 = await L.eligibility(L.idOf(H1)); const rs3 = await L.reshopFor(H1, main(37));
  await runCase(st, 'TC-ELIG-NEG-03', async () => cancel.status !== 200 ? BLOCKED(`could not cancel the hold (CancelAfterHold ${cancel.status}: ${errOf(cancel)})`) : (e3.status === 409 || (e3.status === 200 && e3.res.isChangeable === false)) ? PASS(`cancelled hold: HTTP ${e3.status} ${e3.status === 200 ? JSON.stringify(e3.res) : errOf(e3)}`) : FAIL(`cancelled hold: HTTP ${e3.status} isChangeable=${e3.res?.isChangeable} ${errOf(e3)} (booking status ${H1.bookingStatus})`, { ev: [cancel, rr, e3], inferred: true }));
  await runCase(st, 'TC-RESHOP-NEG-03', async () => cancel.status !== 200 ? BLOCKED('hold not cancelled') : rs3.status === 409 && noData(rs3) ? PASS(`cancelled hold rejected 409 ${errOf(rs3)}`) : FAIL(`cancelled hold: HTTP ${rs3.status} ${errOf(rs3)} offers ${rs3.res?.offers?.length ?? 0}`, { ev: [cancel, rs3], inferred: true }));
  save(); }

// ================= HOLD2: Hold -> PnrReprice -> BookAfterHold -> reissue =================
{ const h = await book('HOLD2', { pax: { ADT: 1 }, mode: 'Hold', purpose: 'Hold -> PnrReprice -> BookAfterHold -> reissue (TC-ELIG-POS-02, FLOW-V2-RI-02, REG-02)' });
  if (!h) { for (const id of ['TC-ELIG-POS-02', 'FLOW-V2-RI-02', 'TC-REISSUE-REG-02']) await runCase(st, id, async () => FAIL(`Hold failed: ${st.meta.arrangeFail?.HOLD2}`)); }
  else { L.setCase('ARRANGE-HOLD2b'); const pr = await L.pnrReprice({ ...L.idOf(h), surName: h.surName }); const bah = await L.bookAfterHold({ ...L.idOf(h), surName: h.surName });
    if (bah.res?.bookingToken && bah.res.bookingToken !== h.bookingToken) { h.bookingToken = bah.res.bookingToken; h.history.push('bookingToken replaced by BookAfterHold'); }
    const ret = await retr(h); h.tickets = tk(ret).map(t => ({ n: t.ticketNumber, s: t.ticketStatus })); h.status = 'Ticketed (BookAfterHold)'; h.bookingStatus = ret.res?.bookingStatus;
    note('HOLD2', `PnrReprice ${pr.status}; BookAfterHold ${bah.status} ${bah.status !== 200 ? errOf(bah).slice(0, 80) : ''}; tickets ${tk(ret).length}`);
    const holdOk = pr.status === 200 && bah.status === 200 && tk(ret).length > 0;
    await runCase(st, 'TC-REISSUE-REG-02', async () => holdOk ? PASS(`Hold 200, PnrReprice ${pr.status}, BookAfterHold ${bah.status}; CancelAfterHold on HOLD1 returned ${st.cancelAfterHold?.status}`) : FAIL(`PnrReprice ${pr.status} ${errOf(pr)}; BookAfterHold ${bah.status} ${errOf(bah)}; tickets ${tk(ret).length}`, { ev: [pr, bah, ret] }));
    if (!holdOk) { for (const id of ['TC-ELIG-POS-02', 'FLOW-V2-RI-02']) await runCase(st, id, async () => BLOCKED('Hold -> BookAfterHold did not produce a ticketed booking')); }
    else { L.setCase('TC-ELIG-POS-02'); const el = await L.eligibility(L.idOf(h));
      await runCase(st, 'TC-ELIG-POS-02', async () => el.status === 200 && el.res.isChangeable === true ? PASS('BookAfterHold booking: 200, isChangeable=true') : FAIL(`HTTP ${el.status} ${errOf(el)} ${JSON.stringify(el.res).slice(0, 100)}`, { ev: [el] }));
      L.setCase('FLOW-V2-RI-02'); const rs = await L.reshopFor(h, main(37)); const offer = eco(rs.res); const rp = offer && await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId });
      const ex = rp?.status === 200 && await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const after = ex?.status === 200 && await retr(h);
      if (ex?.status === 200) note('HOLD2', `reissue D+30 -> D+37 (Exchange ${ex.correlationId})`);
      await runCase(st, 'FLOW-V2-RI-02', async () => after && [el, rs, rp, ex, after].every(r => r.status === 200) && ex.res.pnr === h.pnr && tk(after).length === 1 && segs(after.res).some(s => s.includes(L.dplus(37).slice(0, 10))) ? PASS('Hold->BookAfterHold booking reissued: same pnr, new ticket on D+37') : FAIL(`statuses Eligibility ${el.status}, Reshop ${rs.status}, Reprice ${rp?.status}, Exchange ${ex?.status} ${ex ? errOf(ex) : ''}`, { ev: [el, rs, rp, ex, after].filter(Boolean) })); } }
  save(); }

// ================= V (Economy Lite, never reissued): Void regression -> voided-booking negatives =================
{ const V = bk('V'); const before = await retr(V);
  L.setCase('V-PREVOID'); const rs = await L.reshopFor(V, main(37)); const o = eco(rs.res); const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: o.offerId }); // ids minted BEFORE the void
  L.setCase('TC-REISSUE-REG-03'); const vt = tk(before).map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode }));
  const v = await L.voidTickets({ ...L.idOf(V), surName: V.surName, voidTickets: vt }); const after = await retr(V);
  const voided = v.status === 200 && (after.status === 409 || (tk(after).length && tk(after).every(t => t.ticketStatus === 'Voided')));
  V.voided = voided; V.voidCid = v.correlationId; V.voidNote = voided ? '(TC-REISSUE-REG-03)' : `(Void ${v.status})`; V.bookingStatus = after.status === 200 ? after.res.bookingStatus : `Retrieve ${after.status} ${errOf(after).slice(0, 50)}`;
  note('V', `Void (never reissued) HTTP ${v.status}; Retrieve after ${after.status}`);
  await runCase(st, 'TC-REISSUE-REG-03', async () => voided ? PASS(`Void of never-reissued ticket: 200 ${JSON.stringify(v.res).slice(0, 60)}; Retrieve after: HTTP ${after.status} ${after.status === 200 ? tk(after).map(t => t.ticketStatus) : errOf(after)}`, after.status === 409 ? 'Retrieve of a voided booking returns 409 instead of showing the tickets as Voided' : undefined) : FAIL(`Void ${v.status} ${errOf(v)}`, { ev: [before, v, after] }));
  const e = await L.eligibility(L.idOf(V)); const rsV = await L.reshopFor(V, main(37)); const exV = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); const afterEx = await retr(V);
  if (exV.status === 200) note('V', `UNEXPECTED: Exchange on the voided booking returned 200 (${exV.correlationId})`);
  await runCase(st, 'TC-ELIG-NEG-02', async () => !voided ? BLOCKED('void did not succeed') : (e.status === 409 || (e.status === 200 && e.res.isChangeable === false)) ? PASS(`voided booking: HTTP ${e.status} ${e.status === 200 ? JSON.stringify(e.res) : errOf(e)}`) : FAIL(`voided booking: HTTP ${e.status} isChangeable=${e.res?.isChangeable} ${errOf(e)}`, { ev: [v, after, e], inferred: true }));
  await runCase(st, 'TC-RESHOP-NEG-02', async () => !voided ? BLOCKED('void did not succeed') : rsV.status === 409 && noData(rsV) ? PASS(`voided booking rejected 409 ${errOf(rsV)}`) : FAIL(`voided booking: HTTP ${rsV.status} ${errOf(rsV)} offers ${rsV.res?.offers?.length ?? 0}`, { ev: [v, rsV], inferred: true }));
  await runCase(st, 'TC-EXCHANGE-NEG-04', async () => !voided ? BLOCKED('void did not succeed') : [400, 409].includes(exV.status) && (afterEx.status === 409 || tk(afterEx).every(t => t.ticketStatus === 'Voided')) ? PASS(`Exchange after void rejected ${exV.status} ${errOf(exV)}; booking still voided`) : FAIL(`Exchange with ids minted before the void: HTTP ${exV.status} ${errOf(exV)}; Retrieve after: ${afterEx.status}`, { ev: [rp, v, exV, afterEx], inferred: true }));
  save(); }

// ================= REG-04: Retrieve fields of a never-reissued booking (C) =================
{ const C = bk('C'); L.setCase('TC-REISSUE-REG-04'); const r = await retr(C); const want = ['bookingStatus', 'pnr', 'gdsPNR', 'bookingToken', 'tickets', 'passengersList', 'journeys', 'flightSegments', 'selectedOffer', 'voidCapability', 'creationDate', 'ticketingDate', 'priceClasses', 'baggageDetails', 'contacts', 'supplier'];
  const miss = want.filter(k => !(k in (r.res || {})));
  await runCase(st, 'TC-REISSUE-REG-04', async () => r.status === 200 && !miss.length ? PASS(`Retrieve of never-reissued booking has all §2.11 fields (${want.length} checked)`) : FAIL(`HTTP ${r.status}; missing ${miss}`, { ev: [r] })); }

// ================= REG-01: booking chain from ARRANGE-A =================
{ const lines = fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(c => c.case === 'ARRANGE-A' || c.case === 'SMOKE-A');
  const stat = lines.map(c => `${c.route.split('/').pop()}=${c.status}`);
  await runCase(st, 'TC-REISSUE-REG-01', async () => lines.filter(c => c.case === 'ARRANGE-A').length >= 5 && lines.every(c => c.status === 200) ? PASS(`V2 Search, FareConfirm, AddPassengerDetails, Book, Retrieve all 200 (${stat.join(', ')})`) : FAIL(stat.join(', '), { ev: lines })); }
save(); console.log('b4 done');
