import { L, st, book, save } from './cfg.mjs';
const tries = [ { legs: [['RUH', 'JED', 30]], skip: 3, fam: 'Flex' }, { legs: [['RUH', 'JED', 32]], skip: 5 }, { legs: [['RUH', 'DXB', 30]], skip: 0 } ];
for (const t of tries) {
  delete st.bookings.E;
  const E = await book('E', { pax: { ADT: 1, INF: 1 }, ...t, routeType: 'one-way direct', purpose: 'ADT+INF Reshop, negative hops, AC-03 infant cases' });
  console.log('try', JSON.stringify(t), '=>', E ? 'OK ' + E.pnr + ' ' + E.itinerary + ' ' + E.cabin : 'FAILED ' + JSON.stringify(st.meta.arrangeFail?.E || ''));
  if (E) { delete st.meta.arrangeFail.E; break; }
}
save();
