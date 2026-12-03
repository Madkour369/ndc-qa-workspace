// Stage 0: book A only, then Retrieve + Eligibility (read-only) to learn RiyadhAir shapes before booking the rest.
import { L, st, book, retr, tk, errOf, save, MAIN } from './cfg.mjs';
const A = await book('A', { pax: { ADT: 1 }, legs: [[MAIN.o, MAIN.d, 30]], routeType: 'one-way direct', purpose: 'Core date-change chain, second reissue, 5-exchange limit (AC-03)' });
if (A) {
  L.setCase('SMOKE-A');
  const r = await retr(A);
  console.log('Retrieve', r.status, 'keys:', Object.keys(r.res || {}).join(','));
  console.log('bookingStatus', r.res?.bookingStatus, 'voidCapability', r.res?.voidCapability, 'tickets', JSON.stringify(tk(r).map(t => ({ status: t.ticketStatus, carrier: t.carrierCode, keys: Object.keys(t) }))));
  console.log('tickets container type', Array.isArray(r.res?.tickets) ? 'array' : typeof r.res?.tickets, 'keys sample', Object.keys(r.res?.tickets || {}).length);
  const e = await L.eligibility(L.idOf(A));
  console.log('Eligibility', e.status, JSON.stringify(e.res).slice(0, 300), errOf(e));
  st.meta.smoke = { retrieveKeys: Object.keys(r.res || {}), eligibility: e.status + ' ' + JSON.stringify(e.res).slice(0, 200) };
  save();
}
