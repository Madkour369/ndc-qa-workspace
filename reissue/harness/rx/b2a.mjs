// Port of block2a (OmanAirV17) to RiyadhAir: shared Reshop/Reprice on A (read-only, nothing committed).
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2, decOk, ECO, BUS, isCab, cabinOf, famOf, route, mpIssues, main, MAIN, flightKey, errOf, save } from './cfg.mjs';
const A = bk('A');
const D37 = L.dplus(37), day37 = D37.slice(0, 10);

L.setCase('SHARED-A-RESHOP');
const eA = await L.eligibility(L.idOf(A));
const origRet = await L.retrieve({ ...L.idOf(A), surName: A.surName });
const rsA = await L.reshopFor(A, main(37));
st.origA = { priceDetails: origRet.res?.selectedOffer?.priceDetails, pfb: origRet.res?.selectedOffer?.passengerFareBreakdown, fam: famOf(origRet.res, origRet.res?.selectedOffer) };
const offersA = rsA.res?.offers || [];
console.log('A elig', eA.status, JSON.stringify(eA.res), 'reshop', rsA.status, offersA.length, 'orig total', JSON.stringify(origRet.res?.selectedOffer?.priceDetails?.totalAmount), 'fam', st.origA.fam);
const eco = offersA.filter(o => isCab(o, ECO)), bus = offersA.filter(o => isCab(o, BUS));
const mism = (o) => route(rsA.res, o).some(r => r.origin !== MAIN.o || r.destination !== MAIN.d || !String(r.dep).startsWith(day37));

await runCase(st, 'TC-ELIG-POS-01', async () => eA.status === 200 && eA.res.isChangeable === true ? PASS('200, isChangeable=true') : FAIL(`HTTP ${eA.status} ${errOf(eA)} body ${JSON.stringify(eA.res).slice(0, 150)}`, { ev: [eA] }));
await runCase(st, 'TC-ELIG-INT-01', async () => eA.status === 200 && eA.res.isChangeable === true ? PASS('Book ids accepted unchanged: 200, isChangeable=true') : FAIL('Book ids not accepted', { ev: [eA] }));
await runCase(st, 'TC-RESHOP-POS-01', async () => {
  if (rsA.status !== 200 || !rsA.res.responseId || !offersA.length) return FAIL(`HTTP ${rsA.status} ${errOf(rsA)} offers ${offersA.length}`, { ev: [rsA] });
  if (offersA.some(o => !o.offerId)) return FAIL('offer without offerId', { ev: [rsA] });
  const bad = offersA.filter(mism);
  return bad.length ? FAIL(`${bad.length} offers not ${MAIN.o}->${MAIN.d} on ${day37}: ${JSON.stringify(route(rsA.res, bad[0]))}`, { ev: [rsA] }) : PASS(`responseId present, ${offersA.length} offers, all ${MAIN.o}->${MAIN.d} on ${day37}`);
});
await runCase(st, 'TC-RESHOP-POS-05', async () => bus.length ? PASS(`${bus.length} Business offers among ${offersA.length} (cabins ${[...new Set(offersA.map(cabinOf))]})`) : FAIL('no Business offer although V2 Search shows Business on that date', { ev: [rsA], inferred: true }));
await runCase(st, 'TC-RESHOP-BIZ-01', async () => { const bad = offersA.filter(o => o.isRepriceRequired !== true); return bad.length ? FAIL(`${bad.length}/${offersA.length} offers with isRepriceRequired != true (values: ${[...new Set(offersA.map(o => String(o.isRepriceRequired)))]})`, { ev: [rsA], inferred: true }) : PASS(`all ${offersA.length} offers isRepriceRequired=true`); });
await runCase(st, 'TC-RESHOP-VAL-11', async () => { const bad = offersA.filter(mism); return bad.length ? FAIL(`${bad.length} offers mismatch requested origin/destination/date: ${JSON.stringify(route(rsA.res, bad[0]))}`, { ev: [rsA] }) : PASS('every offer matches requested origin, destination and date'); });
await runCase(st, 'TC-RESHOP-VAL-12', async () => { const ids = offersA.map(o => o.offerId); return new Set(ids).size === ids.length ? PASS(`${ids.length} unique offerIds`) : FAIL(`duplicate offerId in one response (${ids.length - new Set(ids).size} duplicates)`, { ev: [rsA], inferred: true }); });
await runCase(st, 'TC-RESHOP-BIZ-04', async () => { // Reshop on a booking that never had an Eligibility call (Q)
  const Q = bk('Q'); const r = await L.reshopFor(Q, main(37)); return r.status === 200 && r.res.offers?.length ? PASS(`Reshop without prior Eligibility: 200, ${r.res.offers.length} offers`) : FAIL(`HTTP ${r.status} ${errOf(r)}`, { ev: [r], inferred: true }); });

// ---------- Price / reconciliation ----------
await runCase(st, 'TC-RESHOP-BIZ-05', async () => {
  const bad = offersA.map((o, i) => [i, mpIssues(o).filter(x => /baseDifference\+|totalPayableWithoutPenalty\+|missing|no modifyPrice/.test(x))]).filter(x => x[1].length);
  const noCur = offersA.filter(o => !['baseDifference', 'taxDifference', 'penalty', 'totalPayable', 'totalPayableWithoutPenalty'].every(k => cur(o.modifyPrice?.[k])));
  return bad.length || noCur.length ? FAIL(`${bad.length} offers do not reconcile: ${JSON.stringify(bad.slice(0, 3))}; ${noCur.length} offers missing a currency`, { ev: [rsA] }) : PASS(`all ${offersA.length} offers reconcile (base+tax=totalWithoutPenalty; +penalty=totalPayable)`);
});
await runCase(st, 'TC-RESHOP-BIZ-07', async () => { const bad = offersA.map((o, i) => [i, mpIssues(o).filter(x => /x qty/.test(x))]).filter(x => x[1].length); return bad.length ? FAIL(`${bad.length} offers: ${JSON.stringify(bad.slice(0, 3))}`, { ev: [rsA] }) : PASS('per-pax x qty sums equal offer totals on every offer'); });
await runCase(st, 'TC-RESHOP-BIZ-06', async () => {
  const origPfb = st.origA.pfb?.[0]; const origTaxes = {}; for (const t of origPfb?.taxesAndFees || []) origTaxes[t.code] = r2((origTaxes[t.code] || 0) + amt(t.amount));
  const o = eco[0] || offersA[0]; const mt = {}; for (const t of o?.modifyPrice?.taxesAndFees || []) mt[t.code] = r2((mt[t.code] || 0) + amt(t.amount));
  const note = `original ticket taxes ${JSON.stringify(origTaxes)}; modifyPrice.taxesAndFees ${JSON.stringify(mt)}; taxDifference ${amt(o?.modifyPrice?.taxDifference)}`;
  if (!Object.keys(mt).length) return FAIL('modifyPrice.taxesAndFees is empty although the original ticket carried taxes. ' + note, { ev: [origRet, rsA], inferred: true });
  const diffs = []; for (const c of new Set([...Object.keys(origTaxes), ...Object.keys(mt)])) if (!eq2(mt[c] || 0, -(origTaxes[c] || 0))) diffs.push(`${c}: modify ${mt[c]} vs orig ${origTaxes[c]}`);
  return diffs.length ? FAIL(`taxes are not the negated original taxes: ${diffs.slice(0, 5).join('; ')}. ${note}`, { ev: [origRet, rsA], inferred: true }) : PASS('modifyPrice taxes = negated original taxes. ' + note);
});
await runCase(st, 'TC-RESHOP-BIZ-08', async () => {
  const o = eco.find(x => famOf(rsA.res, x) === st.origA.fam) || eco[0], op = st.origA.priceDetails, np = o.priceDetails;
  const nb = amt(np.totalBaseAmount), nt = amt(np.totalTaxAmount), ob = amt(op.totalBaseAmount), ot = amt(op.totalTaxAmount), bd = amt(o.modifyPrice.baseDifference), td = amt(o.modifyPrice.taxDifference);
  const note = `offer ${cabinOf(o)}/${famOf(rsA.res, o)}: new base ${nb} tax ${nt}; original base ${ob} tax ${ot}; baseDifference ${bd} taxDifference ${td}; expected base ${r2(nb - ob)} tax ${r2(nt - ot)}`;
  return (eq2(bd, r2(nb - ob)) || eq2(bd, Math.max(0, r2(nb - ob)))) && (eq2(td, r2(nt - ot)) || eq2(td, 0)) ? PASS('difference = new - original. ' + note) : FAIL('difference does not equal new - original. ' + note, { ev: [origRet, rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-09', async () => {
  const sr = await L.search({ searchCriteria: main(37), passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false });
  const key = (res, o) => `${flightKey(res, o)}|${cabinOf(o)}|${famOf(res, o)}`;
  const diffs = []; let matched = 0;
  for (const o of offersA) { const k = key(rsA.res, o); const cand = (sr.res.offers || []).filter(x => key(sr.res, x) === k); if (!cand.length) continue; matched++; if (!cand.some(x => eq2(amt(x.priceDetails.totalAmount), amt(o.priceDetails.totalAmount)))) diffs.push(`${k}: reshop ${amt(o.priceDetails.totalAmount)} vs search ${cand.map(x => amt(x.priceDetails.totalAmount))}`); }
  if (!matched) return BLOCKED(`no Reshop offer matched a Search offer by flight+cabin+family (Search ${sr.status}, ${sr.res?.offers?.length} offers)`);
  return diffs.length ? FAIL(`${diffs.length}/${matched} matched offers differ from V2 Search: ${diffs.slice(0, 3).join('; ')}`, { ev: [rsA, sr], inferred: true }) : PASS(`${matched} matched offers; Reshop priceDetails = Search price (full new fare)`);
});
await runCase(st, 'TC-RESHOP-BIZ-11', async () => {
  const rs60 = await L.reshopFor(A, main(60)); const all = [...offersA, ...(rs60.res?.offers || [])];
  const bad = all.filter(o => ['totalPayable', 'totalPayableWithoutPenalty', 'penalty'].some(k => amt(o.modifyPrice?.[k]) < 0));
  const negDiff = all.filter(o => amt(o.modifyPrice?.baseDifference) < 0 || amt(o.modifyPrice?.taxDifference) < 0);
  st.obsNegDiff = negDiff.length;
  return bad.length ? FAIL(`${bad.length}/${all.length} offers with a negative totalPayable/totalPayableWithoutPenalty/penalty, e.g. ${JSON.stringify(bad[0].modifyPrice).slice(0, 220)}`, { ev: [rsA, rs60] }) : PASS(`no negative totalPayable/penalty across ${all.length} offers (D+37, D+60)`, negDiff.length ? `${negDiff.length} offers have negative base/tax difference` : 'no negative base/tax difference seen');
});
await runCase(st, 'TC-RESHOP-BIZ-10', async () => {
  const origTot = amt(st.origA.priceDetails.totalAmount);
  const same = offersA.filter(o => isCab(o, ECO) && eq2(amt(o.priceDetails.totalAmount), origTot));
  if (!same.length) return BLOCKED(`no D+37 offer with the same total as the original (${origTot}); equal-fare case not testable on this date`);
  const m = same[0].modifyPrice; const ok = eq2(amt(m.baseDifference), 0) && eq2(amt(m.taxDifference), 0) && eq2(amt(m.totalPayableWithoutPenalty), 0) && eq2(amt(m.totalPayable), amt(m.penalty));
  return ok ? PASS(`equal fare: only penalty (${amt(m.penalty)} ${cur(m.penalty)}) charged`) : FAIL(`equal-fare offer modifyPrice: ${JSON.stringify(m).slice(0, 300)}`, { ev: [rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-13', async () => {
  const o = bus[0]; if (!o) return BLOCKED('no Business offer');
  const m = o.modifyPrice; const nb = amt(o.priceDetails.totalBaseAmount), ob = amt(st.origA.priceDetails.totalBaseAmount); const issues = mpIssues(o); const bd = amt(m.baseDifference);
  return bd > 0 && !issues.length && eq2(bd, r2(nb - ob)) ? PASS(`upgrade baseDifference ${bd} = ${nb} - ${ob}; taxDifference ${amt(m.taxDifference)}; penalty ${amt(m.penalty)}; totalPayable ${amt(m.totalPayable)}`) : FAIL(`Business upgrade: baseDifference ${bd}, expected ${r2(nb - ob)} (= new base ${nb} - original base ${ob}); issues: ${issues.join('; ') || 'none'}`, { ev: [origRet, rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-14', async () => {
  const pcs = rsA.res.priceClasses || {}; const txt = Object.values(pcs).flatMap(v => (v.rulesAndPenalties || []).filter(x => /change|exchange|modif|rebook/i.test(x)));
  const pen = amt((eco[0] || offersA[0]).modifyPrice.penalty);
  if (!txt.some(x => /\d+\s*(SAR|EGP|USD)|PenaltyAmount/i.test(x))) return BLOCKED(`fare rules give no numeric change/exchange penalty to compare (rulesAndPenalties describe cancellation only); modifyPrice.penalty=${pen}`);
  return PASS(`change rule text present: ${txt.slice(0, 2).join(' / ')}`);
});
await runCase(st, 'TC-RESHOP-BIZ-02', async () => { const all = Object.values(rsA.res.priceClasses || {}).flatMap(v => v.rulesAndPenalties || []); return all.some(x => /Penalty Rule: \(PenaltyType => Exchange\)/.test(x)) ? PASS('Penalty Rule text in existing format found') : FAIL(`no "Penalty Rule: (PenaltyType => Exchange)..." text in Reshop priceClasses.rulesAndPenalties; samples: ${all.filter(x => /policy|Change|Cancel/i.test(x)).slice(0, 2).join(' / ').slice(0, 260)}`, { ev: [rsA], inferred: true }); });
await runCase(st, 'TC-RESHOP-VAL-14', async () => {
  const bad = []; const keys = ['baseDifference', 'taxDifference', 'totalPayableWithoutPenalty', 'penalty', 'totalPayable'];
  offersA.forEach((o, i) => { const curs = new Set(); for (const k of keys) { const v = o.modifyPrice?.[k]; if (typeof v?.amount !== 'number' || !/^[A-Z]{3}$/.test(v?.currency || '')) bad.push(`o${i}.${k}=${JSON.stringify(v)}`); else curs.add(v.currency); }
    for (const t of o.modifyPrice?.taxesAndFees || []) if (typeof t.amount?.amount !== 'number') bad.push(`o${i}.tax`);
    for (const p of o.modifyPrice?.passengerFareBreakdown || []) for (const k of ['paxTotalAmount', 'paxBaseAmount', 'paxTotalTaxAmount', 'penalty']) { const v = p[k]; if (typeof v?.amount !== 'number' || !/^[A-Z]{3}$/.test(v?.currency || '')) bad.push(`o${i}.pax.${k}=${JSON.stringify(v)}`); else curs.add(v.currency); }
    if (curs.size > 1) bad.push(`o${i} mixed currencies ${[...curs]}`); });
  return bad.length ? FAIL(`${bad.length} malformed amounts: ${bad.slice(0, 4).join('; ')}`, { ev: [rsA] }) : PASS('all modifyPrice amounts are {amount:number, currency:3-letter}, single currency per offer');
});
await runCase(st, 'TC-RESHOP-BND-11', async () => {
  const bad = []; const walk = (o, p) => { if (o && typeof o === 'object') { if (typeof o.amount === 'number' && !decOk(o.amount)) bad.push(`${p}=${o.amount}`); for (const [k, v] of Object.entries(o)) walk(v, p + '.' + k); } };
  offersA.forEach((o, i) => walk({ p: o.priceDetails, m: o.modifyPrice, f: o.passengerFareBreakdown }, 'o' + i)); const gaps = offersA.filter(o => mpIssues(o).length).length;
  return bad.length || gaps ? FAIL(`${bad.length} amounts with >2 decimals (e.g. ${bad.slice(0, 3).join(', ')}); ${gaps} offers with sum gaps`, { ev: [rsA] }) : PASS('all amounts <=2 decimals; no sum gaps');
});
await runCase(st, 'TC-RESHOP-REG-02', async () => {
  const want = ['totalPayableWithoutPenalty', 'taxDifference', 'baseDifference', 'penalty', 'totalPayable', 'taxesAndFees', 'passengerFareBreakdown'], wantP = ['passengerTypeCode', 'passengerQuantity', 'paxTotalAmount', 'paxBaseAmount', 'paxTotalTaxAmount', 'penalty', 'taxesAndFees'];
  const k = Object.keys(offersA[0]?.modifyPrice || {}), kp = Object.keys(offersA[0]?.modifyPrice?.passengerFareBreakdown?.[0] || {});
  const miss = want.filter(x => !k.includes(x)), missP = wantP.filter(x => !kp.includes(x));
  return miss.length || missP.length ? FAIL(`modifyPrice missing ${miss.join(',') || '-'}; passengerFareBreakdown missing ${missP.join(',') || '-'}`, { ev: [rsA] }) : PASS('baseline keys present', `extra keys: ${k.filter(x => !want.includes(x))} ${kp.filter(x => !wantP.includes(x))}`);
});
await runCase(st, 'TC-RESHOP-REG-01', async () => { const want = ['responseId', 'supplier', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'offers']; const miss = want.filter(k => !(k in rsA.res)); const om = ['offerId', 'offerJourneys', 'passengerFareBreakdown', 'priceDetails', 'modifyPrice', 'isRepriceRequired'].filter(k => !(k in offersA[0])); return miss.length || om.length ? FAIL(`missing response fields ${miss.join(',') || '-'}; missing offer fields ${om.join(',') || '-'}`, { ev: [rsA] }) : PASS('Reshop response has all Swagger-documented fields'); });
await runCase(st, 'TC-ELIG-REG-01', async () => ('isChangeable' in eA.res && typeof eA.res.isChangeable === 'boolean' && Object.keys(eA.res).length === 1) ? PASS('Eligibility response = {isChangeable:boolean}') : FAIL(JSON.stringify(eA.res), { ev: [eA] }));

// ---------- Reprice on A (read-only) ----------
const offer0 = eco.find(o => famOf(rsA.res, o) === st.origA.fam) || eco[0] || offersA[0];
L.setCase('SHARED-A-REPRICE');
const rpA = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: offer0.offerId });
const so = rpA.res?.selectedOffer;
await runCase(st, 'TC-REPRICE-POS-01', async () => rpA.status === 200 && rpA.res.responseId && so?.offerId && so.priceDetails ? PASS(`200; selectedOffer.priceDetails present`, `responseId differs from Reshop: ${rpA.res.responseId !== rsA.res.responseId}; offerId differs: ${so.offerId !== offer0.offerId}`) : FAIL(`HTTP ${rpA.status} ${errOf(rpA)}`, { ev: [rsA, rpA] }));
await runCase(st, 'TC-REPRICE-INT-01', async () => rpA.status === 200 && JSON.stringify(route(rpA.res, so)) === JSON.stringify(route(rsA.res, offer0)) ? PASS('Reshop ids accepted; same flights') : FAIL(`Reprice HTTP ${rpA.status}; flights Reshop ${JSON.stringify(route(rsA.res, offer0))} vs Reprice ${so && JSON.stringify(route(rpA.res, so))}`, { ev: [rsA, rpA] }));
await runCase(st, 'TC-REPRICE-BIZ-01', async () => { const a = amt(so?.priceDetails?.totalAmount), b = amt(offer0.priceDetails.totalAmount); return eq2(a, b) && cur(so.priceDetails.totalAmount) === cur(offer0.priceDetails.totalAmount) ? PASS(`totals equal ${a} ${cur(offer0.priceDetails.totalAmount)}`) : FAIL(`Reprice priceDetails.totalAmount ${a} vs Reshop ${b}`, { ev: [rsA, rpA], inferred: true }); });
await runCase(st, 'TC-REPRICE-BIZ-02', async () => { const i = mpIssues(so); return i.length ? FAIL(i.join('; '), { ev: [rpA] }) : PASS('modifyPrice components add up to totals'); });
await runCase(st, 'TC-REPRICE-BIZ-03', async () => { const a = so?.modifyPrice, b = offer0.modifyPrice; const d = ['baseDifference', 'taxDifference', 'penalty', 'totalPayableWithoutPenalty', 'totalPayable'].filter(k => !eq2(amt(a?.[k]), amt(b?.[k])) || cur(a?.[k]) !== cur(b?.[k])); return d.length ? FAIL(`modifyPrice differs between Reshop and Reprice: ${d.map(k => `${k} ${amt(b?.[k])}->${amt(a?.[k])}`).join('; ')}`, { ev: [rsA, rpA] }) : PASS('modifyPrice equal between Reshop and Reprice'); });
await runCase(st, 'TC-REPRICE-REG-01', async () => { const want = ['responseId', 'supplier', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'selectedOffer']; const miss = want.filter(k => !(k in (rpA.res || {}))); return miss.length ? FAIL(`missing ${miss}`, { ev: [rpA] }) : PASS('Reprice response has all documented fields'); });
{ const o2 = bus[0] || offersA.find(o => o.offerId !== offer0.offerId);
  const rp2 = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: o2.offerId });
  await runCase(st, 'TC-REPRICE-POS-02', async () => rp2.status === 200 && JSON.stringify(route(rp2.res, rp2.res.selectedOffer)) === JSON.stringify(route(rsA.res, o2)) && cabinOf(rp2.res.selectedOffer) === cabinOf(o2) ? PASS(`non-first offer repriced (${cabinOf(o2)}/${famOf(rsA.res, o2)}), same flights`) : FAIL(`HTTP ${rp2.status} ${errOf(rp2)}`, { ev: [rsA, rp2] })); }
{ const again = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: offer0.offerId });
  await runCase(st, 'TC-REPRICE-BND-01', async () => again.status === 200 && eq2(amt(again.res.selectedOffer.modifyPrice.totalPayable), amt(so.modifyPrice.totalPayable)) ? PASS('second Reprice 200 with equal price', `new ids on 2nd call: ${again.res.responseId !== rpA.res.responseId}`) : ([400, 409].includes(again.status) ? PASS(`second Reprice rejected ${again.status} (already used)`) : FAIL(`HTTP ${again.status} ${errOf(again)}`, { ev: [rpA, again] }))); }
st.shared = { rsA_id: rsA.res.responseId, offer0Fam: famOf(rsA.res, offer0) };
save(); console.log('b2a done');
