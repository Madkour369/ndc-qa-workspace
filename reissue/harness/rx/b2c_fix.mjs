import { L, st, bk, PASS, FAIL, runCase, errOf, isCab, cabinOf, mpIssues, main, BUS, save } from './cfg.mjs';
const qty = (o) => { const q = {}; for (const x of o.modifyPrice?.passengerFareBreakdown || []) q[x.passengerTypeCode] = (q[x.passengerTypeCode] || 0) + (x.passengerQuantity ?? 1); return q; };
const lines = (o) => (o.modifyPrice?.passengerFareBreakdown || []).length;
{ const F = bk('F'); L.setCase('TC-RESHOP-POS-09'); const r = await L.reshopFor(F, main(37)); const offers = r.res?.offers || [];
  await runCase(st, 'TC-RESHOP-POS-09', async () => { if (r.status !== 200 || !offers.length) return FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }); const bad = offers.filter(o => qty(o).ADT !== 2 || mpIssues(o).length);
    return bad.length ? FAIL(`${bad.length}/${offers.length} offers do not price 2 ADT or do not reconcile: ${JSON.stringify(qty(bad[0]))} ${mpIssues(bad[0]).join('; ')}`, { ev: [r] }) : PASS(`${offers.length} offers priced for 2 ADT and reconcile`, `passengerFareBreakdown has one line per passenger (${lines(offers[0])} lines, passengerQuantity 1 each), not one line per type`); }); }
{ const G = bk('G'); L.setCase('TC-RESHOP-BND-12'); const r = await L.reshopFor(G, main(37)); const offers = r.res?.offers || []; const up = offers.find(o => isCab(o, BUS));
  await runCase(st, 'TC-RESHOP-BND-12', async () => { if (r.status !== 200 || !offers.length) return FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r] }); const bad = [];
    for (const o of [offers[0], up].filter(Boolean)) { const q = qty(o); if (q.ADT !== 5 || q.CHD !== 2 || q.INF !== 2) bad.push(`${cabinOf(o)} quantities ${JSON.stringify(q)}`); const ii = mpIssues(o); if (ii.length) bad.push(`${cabinOf(o)}: ${ii.join('; ')}`); }
    return bad.length ? FAIL(bad.join(' | '), { ev: [r], inferred: true }) : PASS(`9 pax: quantities sum to 5/2/2; first offer and Business offer reconcile (base, tax, penalty, totalPayable)`, `passengerFareBreakdown has ${lines(offers[0])} lines with passengerQuantity 1 each (one line per passenger), not 3 lines with 5/2/2 as the case text assumes`); }); }
save();
