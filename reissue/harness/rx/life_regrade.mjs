// One-off re-grade of the 2026-12-02 TC-LIFE run with the stricter seat rule now in life.mjs (a carried seat must keep its
// seat number), and TC-REISSUE-BIZ-10 / BIZ-11 unblocked with the TC-LIFE-05 data. Reads the masked call log; changes results only.
import fs from 'node:fs';
import { L, st, save } from './cfg.mjs';
const log = fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l));
const of = (id) => log.filter(c => c.case === id);
const last = (id, ep) => of(id).filter(c => c.route.endsWith(ep) && c.status === 200).pop();
const rules = (c) => (Object.values(c?.res?.emdTickets || {}).flat().find(e => /Seat/i.test(JSON.stringify(e)) || true)?.emdCancelationRules || []).map(r => r.description.split('.')[0]).slice(0, 2).join(' / ');
const seatEmdRules = (c, seatAncCode) => { const all = Object.values(c?.res?.emdTickets || {}).flat(); const e = seatAncCode ? all.find(x => String(x.ancillaryCode || x.serviceCode).startsWith(seatAncCode)) : all.find(x => /14A|Seat/i.test(`${x.ancillaryCode} ${x.serviceCode}`)) || all[all.length - 1]; return (e?.emdCancelationRules || []).map(r => r.description.split('. Valid')[0]).slice(0, 2).join(' / '); };
const tot = (c) => c?.res?.selectedOffer?.priceDetails || {};
const amt = (m) => m?.amount;
for (const id of ['TC-LIFE-03', 'TC-LIFE-05']) {
  const r0 = of(id).filter(c => c.route.endsWith('Retrieve') && c.status === 200)[0], r1 = last(id, 'Retrieve'), ex = last(id, 'Exchange');
  const p0 = tot(r0), p1 = tot(r1), m = ex?.res?.selectedOffer?.modifyPrice || {};
  const seatBefore = Object.values(r0?.res?.passengersSelectedSeats || {}).flatMap(x => Object.values(x)).map(s => `${s.cellCode} (${s.price?.amount} ${s.price?.currency})`).join(', ');
  const seatAfter = Object.values(r1?.res?.passengersSelectedAncillaries || {}).flatMap(a => Object.values(a.segmentsSelectedAncillaries || {}).flat()).filter(d => d.additionalServiceCategory === 'Seat').map(d => `${d.serviceCode} "${d.description}" ${d.price?.amount} ${d.price?.currency}`).join(', ');
  const before = seatEmdRules(r0), after = seatEmdRules(r1, 'I053');
  const note = `seat lost its seat number in the reissue: before the Exchange Retrieve has passengersSelectedSeats ${seatBefore} and totalSelectedSeatsAmount ${amt(p0.totalSelectedSeatsAmount)}; after the Exchange (Correlation ID ${ex.correlationId}) passengersSelectedSeats is empty and totalSelectedSeatsAmount is null; the seat is kept only as a paid Seat ancillary ${seatAfter} on the new flight, with no seat number (final Retrieve Correlation ID ${r1.correlationId}). Seat EMD cancellation rules changed from "${before}" to "${after}". Money: no double charge - Exchange base ${amt(m.baseDifference)}, tax ${amt(m.taxDifference)}, penalty ${amt(m.penalty)}, totalPayable ${amt(m.totalPayable)} SAR; Retrieve totalAmount ${amt(p0.totalAmount)} -> ${amt(p1.totalAmount)} SAR (ancillaries ${amt(p0.totalAncillariesAmount)} -> ${amt(p1.totalAncillariesAmount)}). Full run note: ${st.results[id].note}`;
  st.results[id] = { ...st.results[id], status: 'FAIL', inferredFail: true, note, cids: [...new Set(of(id).map(c => c.correlationId))] };
  st.failCalls ||= {}; st.failCalls[id] = of(id).filter(c => !/Search|FareConfirm|AddPassengerDetails/.test(c.route));
  console.log('FAIL', id, L.maskText(note).slice(0, 300));
}
{ // BIZ-10 / BIZ-11 from TC-LIFE-05 (PNR V5X9YS: seat 14A + baggage C0CU + meal CHML)
  const id = 'TC-LIFE-05'; const r0 = of(id).filter(c => c.route.endsWith('Retrieve') && c.status === 200)[0], r1 = last(id, 'Retrieve'), ex = last(id, 'Exchange');
  const p0 = tot(r0), p1 = tot(r1), m = ex.res.selectedOffer.modifyPrice; const cids = [...new Set(of(id).map(c => c.correlationId))];
  const money = `Exchange modifyPrice base ${amt(m.baseDifference)}, tax ${amt(m.taxDifference)}, penalty ${amt(m.penalty)}, totalPayable ${amt(m.totalPayable)} SAR (Correlation ID ${ex.correlationId})`;
  st.results['TC-REISSUE-BIZ-10'] = { id: 'TC-REISSUE-BIZ-10', status: 'FAIL', inferredFail: true, cids,
    note: `Unblocked by TC-LIFE-05 (PNR ${st.bookings.LIFE05.pnr}, seat 14A + baggage C0CU + meal CHML bought before Book). Meal CHML and baggage C0CU are kept and moved to the new flight (EMDs still Booked). The seat is not kept consistently: seat 14A leaves passengersSelectedSeats and is kept only as a "Seat" ancillary I053 (1437.5 SAR) with no seat number; its EMD refund rules change to 0% refund. No ancillary is charged twice: ${money}. Evidence: reissue/evidence/riyadhair-ne7/TC-LIFE-05/.` };
  st.results['TC-REISSUE-BIZ-11'] = { id: 'TC-REISSUE-BIZ-11', status: 'PASS', cids,
    note: `Unblocked by TC-LIFE-05 (PNR ${st.bookings.LIFE05.pnr}). The reissue amount carries the ancillary and seat value over (not credited, not charged again): ${money} = penalty 115 minus tax 0.12. Retrieve totals reconcile: before totalAmount ${amt(p0.totalAmount)} (seats ${amt(p0.totalSelectedSeatsAmount)} + ancillaries ${amt(p0.totalAncillariesAmount)}), after ${amt(p1.totalAmount)} (ancillaries ${amt(p1.totalAncillariesAmount)}, the seat now counted inside ancillaries); difference ${(amt(p0.totalAmount) - amt(p1.totalAmount)).toFixed(2)} = the tax difference.`,
    obs: 'the seat amount moves from totalSelectedSeatsAmount to totalAncillariesAmount after the reissue (see TC-LIFE-05)' };
  st.failCalls['TC-REISSUE-BIZ-10'] = of(id).filter(c => !/Search|FareConfirm|AddPassengerDetails/.test(c.route));
  console.log('FAIL TC-REISSUE-BIZ-10 |', L.maskText(st.results['TC-REISSUE-BIZ-10'].note).slice(0, 200));
  console.log('PASS TC-REISSUE-BIZ-11 |', L.maskText(st.results['TC-REISSUE-BIZ-11'].note));
}
save();
