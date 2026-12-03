// RiyadhAir edge cases (RX-EDGE-*), documented in reissue/TestCases/RiyadhAir_Edge/RX-EDGE_cases.md.
// All expectations are INFERRED (no explicit spec line) unless a case says otherwise: failures go to Product / Dev questions.
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, isCab, segs, crit, main, ECO, BUS, tk, retr, chain, ok200, errOf, save, note, pick, mpIssues, amt, noData } from './cfg.mjs';
const E = { inferred: true };
const day = (k) => L.dplus(k).slice(0, 10);
const has = (r, od, k) => segs(r?.res).some(s => s.startsWith(od + ' ' + day(k)));
const eco = (res) => pick(res, { cabin: ECO })[0];
const ecoStops = (n) => (res) => pick(res, { cabin: ECO, stops: n })[0];
const tw = (o) => amt(o?.modifyPrice?.totalPayableWithoutPenalty);
const sum = (c) => `${[c.el, c.rs, c.rp, c.ex, c.after].filter(Boolean).map(r => r.status).join('/')}`;
async function run(id, key, crit_, pickFn, check, label) {
  L.setCase(id); const b = bk(key); const c = await chain(b, crit_, pickFn);
  if (c.fail) { note(key, `${id} stopped: ${c.fail}`); return runCase(st, id, async () => FAIL(`${label}: chain stopped: ${c.fail}`, { ev: [c.before, c.el, c.rs, c.rp, c.ex].filter(Boolean), ...E })), c; }
  note(key, `${id}: ${label} (Exchange ${c.ex.correlationId})`);
  const why = check(c); await runCase(st, id, async () => ok200(c) && !why ? PASS(`${label}: hops ${sum(c)}; Retrieve ${segs(c.after.res).join(' | ')}`) : FAIL(`${label}: hops ${sum(c)}; ${why || 'non-200 hop'}; Retrieve ${segs(c.after.res).join(' | ')}`, { ev: c.ev, ...E }));
  save(); return c;
}
const reject = (id, r, label, codes = [400, 409]) => runCase(st, id, async () => codes.includes(r.status) && noData(r) ? PASS(`${label}: rejected HTTP ${r.status} ${errOf(r)}`) : FAIL(`${label}: expected ${codes.join('/')}, got HTTP ${r.status} ${errOf(r)}`, { ev: [r], ...E }));

// ===== Round trip (KDEKH4: RUH-CAI D+30 + CAI-RUH D+37) =====
await run('RX-EDGE-RT-01', 'RT', [crit('RUH', 'CAI', 33)], eco, (c) => !has(c.after, 'RUH-CAI', 33) ? 'outbound not on D+33' : !has(c.after, 'CAI-RUH', 37) ? 'inbound changed although not requested' : tk(c.after).length !== 1 ? `ticket count ${tk(c.after).length}` : '', 'RT outbound-only date change D+30 -> D+33');
await run('RX-EDGE-RT-02', 'RT', [crit('CAI', 'RUH', 40)], eco, (c) => !has(c.after, 'CAI-RUH', 40) ? 'inbound not on D+40' : !has(c.after, 'RUH-CAI', 33) ? 'outbound changed although not requested' : '', 'RT inbound-only date change D+37 -> D+40');
{ L.setCase('RX-EDGE-RT-03'); const r = await L.reshopFor(bk('RT'), [crit('RUH', 'CAI', 34), crit('CAI', 'RUH', 41)]);
  await runCase(st, 'RX-EDGE-RT-03', async () => r.status === 409 && /more than one journey/i.test(JSON.stringify(r.res)) ? PASS(`RT both legs in one Reshop: 409 ${errOf(r)}`, 'both-leg change is not supported: two separate reissues are needed') : r.status === 200 ? PASS(`RT both legs accepted 200 (${r.res?.offers?.length} offers)`) : FAIL(`RT both legs: HTTP ${r.status} ${errOf(r)}`, { ev: [r], ...E })); }
{ L.setCase('RX-EDGE-RT-04'); const r = await L.reshopFor(bk('RT'), [crit('RUH', 'CAI', 45)]); // outbound after the inbound (D+40)
  let rp = null; const o = r.status === 200 ? eco(r.res) : null; if (o) rp = await L.reprice({ responseId: r.res.responseId, selectedOfferId: o.offerId });
  await runCase(st, 'RX-EDGE-RT-04', async () => r.status >= 400 && r.status < 500 ? PASS(`outbound moved after the inbound: Reshop rejected ${r.status} ${errOf(r)}`) : rp && rp.status >= 400 && rp.status < 500 ? PASS(`Reshop 200 but Reprice rejected ${rp.status} ${errOf(rp)}`, 'out-of-order itinerary is only caught at Reprice') : FAIL(`outbound D+45 after the inbound D+40: Reshop ${r.status} (${r.res?.offers?.length ?? 0} offers)${rp ? `, Reprice ${rp.status}` : ''}: the out-of-order itinerary is accepted (Exchange not sent)`, { ev: [r, rp].filter(Boolean), ...E })); save(); }

// ===== Multi-city (FTMENN: RUH-JED D+30 + JED-CAI D+33) =====
await run('RX-EDGE-MC-01', 'MC', [crit('JED', 'CAI', 36)], eco, (c) => !has(c.after, 'JED-CAI', 36) ? 'leg 2 not on D+36' : !has(c.after, 'RUH-JED', 30) ? 'leg 1 changed although not requested' : '', 'multi-city leg-2-only date change D+33 -> D+36');
{ L.setCase('RX-EDGE-MC-02'); const r = await L.reshopFor(bk('MC'), [crit('RUH', 'JED', 31), crit('JED', 'CAI', 37)]);
  await runCase(st, 'RX-EDGE-MC-02', async () => r.status === 409 && /more than one journey/i.test(JSON.stringify(r.res)) ? PASS(`multi-city both legs: 409 ${errOf(r)}`, 'both-leg change not supported') : r.status === 200 ? PASS(`multi-city both legs accepted 200`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r], ...E })); }
await run('RX-EDGE-MC-03', 'MC', [crit('RUH', 'JED', 32)], eco, (c) => !has(c.after, 'RUH-JED', 32) ? 'leg 1 not on D+32' : !has(c.after, 'JED-CAI', 36) ? 'leg 2 changed' : '', 'multi-city leg-1-only date change D+30 -> D+32 (second reissue on the PNR)');

// ===== Connecting (PBA5Z6: JED-CAI via RUH D+30) and direct (526DT4: JED-RUH D+30) =====
await run('RX-EDGE-CONN-01', 'CONN', [crit('JED', 'CAI', 35)], ecoStops(1), (c) => segs(c.after.res).length !== 2 || !has(c.after, 'JED-RUH', 35) ? 'not 2 segments on D+35' : '', 'connecting -> connecting date change D+30 -> D+35 (both segments move)');
await run('RX-EDGE-CONN-02', 'CONN', [crit('JED', 'RUH', 38)], ecoStops(0), (c) => segs(c.after.res).length !== 1 || !has(c.after, 'JED-RUH', 38) ? `expected 1 direct segment JED-RUH D+38, got ${segs(c.after.res).length}` : '', 'connecting JED-CAI -> direct JED-RUH (destination change, second reissue)');
await run('RX-EDGE-CONN-03', 'X', [crit('JED', 'CAI', 35)], ecoStops(1), (c) => segs(c.after.res).length !== 2 ? `expected 2 segments, got ${segs(c.after.res).length}` : '', 'direct JED-RUH -> connecting JED-CAI via RUH');
{ L.setCase('RX-EDGE-CONN-04'); const r = await L.reshopFor(bk('X'), [crit('RUH', 'CAI', 40)]); // only the 2nd segment of the connection
  await runCase(st, 'RX-EDGE-CONN-04', async () => r.status >= 400 && r.status < 500 && noData(r) ? PASS(`single-segment change of a connecting journey (RUH-CAI only) rejected ${r.status} ${errOf(r)}`) : FAIL(`Reshop for one segment of a connection: HTTP ${r.status} ${errOf(r)} (${r.res?.offers?.length ?? 0} offers); the journey cannot be split by segment`, { ev: [r], ...E })); save(); }

// ===== Date / time boundaries (H: Business, RUH-JED D+30) =====
await run('RX-EDGE-DT-01', 'H', main(30), (res) => pick(res, { cabin: BUS, notFlights: bk('H').flights })[0], (c) => !has(c.after, 'RUH-JED', 30) ? 'date changed' : '', 'same-day time shift (other flight, same date)');
await run('RX-EDGE-DT-02', 'H', main(25), (res) => pick(res, { cabin: BUS })[0], (c) => !has(c.after, 'RUH-JED', 25) ? 'not on D+25' : '', 'change to an EARLIER date D+30 -> D+25');
{ L.setCase('RX-EDGE-DT-03'); await reject('RX-EDGE-DT-03', await L.reshopFor(bk('P'), main(-1)), 'Reshop to a past date (D-1)', [400]); }
{ L.setCase('RX-EDGE-DT-04'); const r = await L.reshopFor(bk('P'), main(0)); await runCase(st, 'RX-EDGE-DT-04', async () => r.status < 500 ? PASS(`Reshop to TODAY: HTTP ${r.status} ${r.status === 200 ? (r.res.offers?.length + ' offers') : errOf(r)}`, 'boundary recorded') : FAIL(`HTTP ${r.status}`, { ev: [r], ...E })); }
{ L.setCase('RX-EDGE-DT-05'); const r = await L.reshopFor(bk('P'), main(360)); await runCase(st, 'RX-EDGE-DT-05', async () => r.status < 500 ? PASS(`Reshop at D+360: HTTP ${r.status} ${r.status === 200 ? (r.res.offers?.length + ' offers') : errOf(r)}`, 'far-future boundary recorded') : FAIL(`HTTP ${r.status}`, { ev: [r], ...E })); save(); }

// ===== Fare difference sign (G: 5/2/2 Lite) =====
{ L.setCase('RX-EDGE-FARE-00'); const r = await L.reshopFor(bk('G'), main(44)); const offs = (r.res?.offers || []).filter(o => isCab(o, ECO));
  const neg = offs.filter(o => tw(o) < 0), zero = offs.filter(o => tw(o) === 0), pos = offs.filter(o => tw(o) > 0);
  const bad = offs.map(o => [o, mpIssues(o)]).filter(([, i]) => i.length);
  const negBad = neg.filter(o => amt(o.modifyPrice.totalPayable) < 0);
  st.meta.fareSign = { neg: neg.length, zero: zero.length, pos: pos.length };
  await runCase(st, 'RX-EDGE-FARE-01', async () => !bad.length ? PASS(`Reshop G D+44: ${offs.length} Economy offers: ${neg.length} negative, ${zero.length} zero, ${pos.length} positive difference; modifyPrice arithmetic consistent for all`, negBad.length ? `${negBad.length} negative-difference offers have a negative totalPayable (a refund is offered)` : (neg.length ? 'negative difference: totalPayable stays >= 0' : undefined)) : FAIL(`${bad.length} offers with modifyPrice inconsistencies, e.g. ${bad[0][1].join('; ')}`, { ev: [r], ...E }));
  const z = zero[0] || null;
  if (!z) await runCase(st, 'RX-EDGE-FARE-02', async () => BLOCKED(`no zero-difference Economy offer for G on D+44 (${neg.length} neg / ${pos.length} pos)`));
  else { const rp = await L.reprice({ responseId: r.res.responseId, selectedOfferId: z.offerId }); const ex = rp.status === 200 ? await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }) : null; const after = await retr(bk('G'));
    if (ex?.status === 200) note('G', `RX-EDGE-FARE-02 zero-difference exchange to D+44 (${ex.correlationId})`);
    await runCase(st, 'RX-EDGE-FARE-02', async () => ex?.status === 200 && has(after, 'RUH-JED', 44) && eq(amt(rp.res.selectedOffer?.modifyPrice?.totalPayable), amt(rp.res.selectedOffer?.modifyPrice?.penalty)) ? PASS(`zero fare difference: only the penalty is charged (${amt(rp.res.selectedOffer.modifyPrice.totalPayable)} SAR); exchanged to D+44`) : FAIL(`zero difference: Reprice ${rp.status}, Exchange ${ex?.status}; totalPayable ${amt(rp.res?.selectedOffer?.modifyPrice?.totalPayable)} vs penalty ${amt(rp.res?.selectedOffer?.modifyPrice?.penalty)}`, { ev: [r, rp, ex, after].filter(Boolean), ...E })); }
  // Out-of-sequence replays on the same reshop / reprice ids (after the Exchange above, or with fresh ids)
  const o2 = pos[0] || neg[0]; if (o2) { L.setCase('RX-EDGE-SEQ-01'); const rp2 = await L.reprice({ responseId: r.res.responseId, selectedOfferId: o2.offerId });
    await runCase(st, 'RX-EDGE-SEQ-01', async () => z && rp2.status >= 400 && rp2.status < 500 ? PASS(`Reprice with a Reshop responseId already consumed by an Exchange rejected ${rp2.status} ${errOf(rp2)}`) : z ? FAIL(`Reprice on a consumed Reshop responseId returned ${rp2.status} ${rp2.status === 200 ? '(re-usable after Exchange)' : errOf(rp2)}`, { ev: [rp2], ...E }) : BLOCKED('no prior Exchange on this Reshop'));
    if (z && rp2.status === 200) { const ex2 = await L.exchange({ responseId: rp2.res.responseId, selectedOfferId: rp2.res.selectedOffer.offerId }); const a2 = await retr(bk('G'));
      if (ex2.status === 200) note('G', `RX-EDGE-SEQ-02 stale-Reshop Exchange ACCEPTED (${ex2.correlationId})`);
      await runCase(st, 'RX-EDGE-SEQ-02', async () => ex2.status >= 400 && ex2.status < 500 ? PASS(`Exchange from a stale Reshop (already exchanged) rejected ${ex2.status} ${errOf(ex2)}`) : FAIL(`Exchange from a stale Reshop returned ${ex2.status}; Retrieve ${segs(a2.res).join(' | ')}`, { ev: [rp2, ex2, a2], ...E })); } }
  save(); }
// Replay of an Exchange with the same Reprice responseId (D: second reissue RUH-CAI D+40 -> RUH-JED D+47 = destination change)
{ const c = await run('RX-EDGE-2ND-01', 'D', main(47), eco, (c) => !has(c.after, 'RUH-JED', 47) ? 'not on RUH-JED D+47' : c.ex.res.pnr !== bk('D').pnr ? 'pnr changed' : tk(c.after).length !== 2 ? `tickets ${tk(c.after).length}` : '', 'second reissue with destination change RUH-CAI -> RUH-JED (ADT+CHD)');
  if (c.ex?.status === 200) { L.setCase('RX-EDGE-SEQ-03'); const ex2 = await L.exchange({ responseId: c.rp.res.responseId, selectedOfferId: c.rp.res.selectedOffer.offerId }); const a = await retr(bk('D'));
    await runCase(st, 'RX-EDGE-SEQ-03', async () => ex2.status >= 400 && ex2.status < 500 && tk(a).length === 2 ? PASS(`Exchange replay with the same Reprice responseId rejected ${ex2.status} ${errOf(ex2)}; tickets unchanged`) : FAIL(`Exchange replay returned ${ex2.status} ${errOf(ex2)}; tickets after ${tk(a).length}`, { ev: [ex2, a], ...E })); }
  save(); }
// Negative fare difference executed: F (Business) -> Economy, D+44
await run('RX-EDGE-FARE-03', 'F', main(44), (res) => pick(res, { cabin: ECO }).sort((a, b) => tw(a) - tw(b))[0], (c) => { const m = c.rp.res.selectedOffer?.modifyPrice; return !has(c.after, 'RUH-JED', 44) ? 'not on D+44' : !(amt(m?.baseDifference) < 0) ? `baseDifference ${amt(m?.baseDifference)} is not negative for a downgrade` : mpIssues(c.rp.res.selectedOffer).join('; '); }, 'downgrade Business -> Economy (negative fare difference)');

// ===== Identity / pax mismatches =====
{ L.setCase('RX-EDGE-ID-01'); await reject('RX-EDGE-ID-01', await L.eligibility({ pnr: bk('P').pnr, gdsPNR: bk('P').gdsPNR, bookingToken: bk('Q').bookingToken }), 'Eligibility with the pnr of P and the bookingToken of Q'); }
{ L.setCase('RX-EDGE-ID-02'); await reject('RX-EDGE-ID-02', await L.reshop({ pnr: bk('P').pnr, gdsPNR: bk('P').gdsPNR, bookingToken: bk('Q').bookingToken, searchCriteria: main(50), passengers: L.paxArray(bk('P').pax) }), 'Reshop with the pnr of P and the bookingToken of Q'); }
{ L.setCase('RX-EDGE-PAX-01'); await reject('RX-EDGE-PAX-01', await L.reshopFor(bk('P'), main(50), L.paxArray({ ADT: 2 })), 'Reshop on 2ADT+INF sending only 2 ADT (infant left out)'); }
{ L.setCase('RX-EDGE-PAX-02'); await reject('RX-EDGE-PAX-02', await L.reshopFor(bk('Q'), main(50), L.paxArray({ ADT: 3 })), 'Reshop on 2ADT+CHD sending 3 ADT (types do not match the booking)'); }
{ L.setCase('RX-EDGE-PAX-03'); await reject('RX-EDGE-PAX-03', await L.reshopFor(bk('C'), main(50), L.paxArray({ ADT: 1, CHD: 2 })), 'Reshop on ADT+CHD+INF sending the infant as CHD'); }
save(); console.log('edge done');
function eq(a, b) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 0.01; }
