import { L, st, bk, errOf, book, MAIN, save } from './cfg.mjs';
L.setCase('SMOKE-LITE');
for (const k of ['C', 'V']) { const b = bk(k); const e = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, [{ origin: 'RUH', destination: 'JED', date: L.dplus(37) }]);
  console.log(k, b.cabin, 'Eligibility', e.status, JSON.stringify(e.res).slice(0, 80), errOf(e), '| Reshop', rs.status, 'offers', rs.res?.offers?.length ?? 0, errOf(rs)); }
const E = await book('E', { pax: { ADT: 1, INF: 1 }, legs: [[MAIN.o, MAIN.d, 31]], routeType: 'one-way direct', purpose: 'ADT+INF Reshop, negative hops, AC-03 infant cases (D+31: D+30 infant inventory exhausted)' });
console.log('E', E ? E.pnr : 'failed', JSON.stringify(st.meta.arrangeFail?.E || ''));
if (E && st.meta.arrangeFail) delete st.meta.arrangeFail.E; save();
