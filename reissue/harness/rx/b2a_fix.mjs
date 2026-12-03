import { L, st, bk, PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, famOf, cabinOf, main, save } from './cfg.mjs';
const A = bk('A'); L.setCase('TC-RESHOP-BIZ-14');
const ret = await L.retrieve({ ...L.idOf(A), surName: A.surName }); const rs = await L.reshopFor(A, main(37));
const penRule = (txt) => { const m = /PenaltyType => Exchange\)[^|]*?PenaltyAmount => ([\d.]+)\)[^|]*?PenaltyCurrency => ([A-Z]{3})/.exec(txt); return m ? { amount: +m[1], currency: m[2] } : null; };
const bookedFam = famOf(ret.res, ret.res.selectedOffer); const pcId = ret.res.selectedOffer.passengerFareBreakdown[0].segmentDetails[0].priceClassRefId;
const bookedRules = (ret.res.priceClasses?.[pcId]?.rulesAndPenalties || []).join(' | '); const rule = penRule(bookedRules) || (() => { const o = rs.res.offers.find(x => famOf(rs.res, x) === bookedFam && cabinOf(x) === cabinOf(ret.res.selectedOffer)); const pc = o && rs.res.priceClasses[o.passengerFareBreakdown[0].segmentDetails[0].priceClassRefId]; const r = penRule((pc?.rulesAndPenalties || []).join(' | ')); return r && { ...r, src: 'Reshop priceClasses of the booked family' }; })();
const fams = {}; for (const o of rs.res.offers) { const f = `${cabinOf(o)}/${famOf(rs.res, o)}`; const pc = rs.res.priceClasses[o.passengerFareBreakdown[0].segmentDetails[0].priceClassRefId]; (fams[f] ||= { rule: penRule((pc?.rulesAndPenalties || []).join(' | ')), pens: new Set() }).pens.add(amt(o.modifyPrice.passengerFareBreakdown?.[0]?.penalty)); }
const tbl = Object.fromEntries(Object.entries(fams).map(([k, v]) => [k, { offerRule: v.rule?.amount ?? null, modifyPricePenaltyPerPax: [...v.pens] }]));
st.penaltyTable = { bookedFam, bookedRule: rule, tbl };
await runCase(st, 'TC-RESHOP-BIZ-14', async () => {
  if (!rule) return BLOCKED(`booked family ${bookedFam}: Retrieve fare rules carry no numeric Exchange PenaltyAmount (rules: ${bookedRules.slice(0, 160)})`);
  const bad = rs.res.offers.filter(o => { const p = o.modifyPrice.passengerFareBreakdown?.[0]?.penalty; return !eq2(amt(p), rule.amount) || cur(p) !== rule.currency; });
  const note = `booked ${bookedFam} rule PenaltyAmount ${rule.amount} ${rule.currency}; per-family table ${JSON.stringify(tbl)}`;
  return bad.length ? FAIL(`${bad.length}/${rs.res.offers.length} offers: modifyPrice penalty per pax differs from the booked fare's Exchange PenaltyAmount ${rule.amount} ${rule.currency} (seen ${[...new Set(bad.map(o => amt(o.modifyPrice.passengerFareBreakdown?.[0]?.penalty)))]}). ${note}`, { ev: [ret, rs], inferred: true }) : PASS(`every offer penalty per pax = booked rule ${rule.amount} ${rule.currency}. ${note}`);
});
save();

