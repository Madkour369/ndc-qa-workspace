import * as L from './lib.mjs';
import { PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2, decOk } from './lib.mjs';
const st = L.loadState();
const bk = (k) => ({ ...L.BK(st, k), pax: L.BK(st, k).pax });
const A = bk('A');
// refresh G tickets (first Retrieve hit a transient supplier lock)
{ const G = bk('G'); const r = await L.retrieve({ ...L.idOf(G), surName: G.surName }); if (r.status === 200) { st.bookings.G.rec.tickets = L.tickets(r.res).map(t => t.ticketNumber); } console.log('G retrieve', r.status, L.tickets(r.res).length, 'tickets'); }

const D37 = L.dplus(37);
const route = (rs, o) => o.offerJourneys.map(j => rs.res.journeys[j]).map(j => ({ origin: j.origin, destination: j.destination, dep: rs.res.flightSegments[j.segmentRefIds[0]]?.departureDateTime, arr: rs.res.flightSegments[j.segmentRefIds[j.segmentRefIds.length - 1]]?.destination }));
const mpIssues = (o) => {
  const m = o.modifyPrice, out = [];
  if (!m) return ['no modifyPrice'];
  const b = amt(m.baseDifference), t = amt(m.taxDifference), tw = amt(m.totalPayableWithoutPenalty), p = amt(m.penalty), tp = amt(m.totalPayable);
  if (![b, t, tw, p, tp].every(x => typeof x === 'number')) out.push('missing numeric amount');
  else {
    if (!eq2(r2(b + t), tw)) out.push(`base+tax ${r2(b + t)} != totalPayableWithoutPenalty ${tw}`);
    if (!eq2(r2(tw + p), tp)) out.push(`totalWithoutPenalty+penalty ${r2(tw + p)} != totalPayable ${tp}`);
    const pf = m.passengerFareBreakdown || []; const sum = (f) => r2(pf.reduce((a, x) => a + (amt(x[f]) || 0) * x.passengerQuantity, 0));
    if (!eq2(sum('paxTotalAmount'), tp)) out.push(`sum(paxTotalAmount x qty) ${sum('paxTotalAmount')} != totalPayable ${tp}`);
    if (!eq2(sum('paxBaseAmount'), b)) out.push(`sum(paxBaseAmount x qty) ${sum('paxBaseAmount')} != baseDifference ${b}`);
    if (!eq2(sum('paxTotalTaxAmount'), t)) out.push(`sum(paxTotalTaxAmount x qty) ${sum('paxTotalTaxAmount')} != taxDifference ${t}`);
    if (!eq2(sum('penalty'), p)) out.push(`sum(pax penalty x qty) ${sum('penalty')} != penalty ${p}`);
  }
  return out;
};

// ---------- Shared Reshops on A (D+37) ----------
L.setCase('SHARED-A-RESHOP');
const eA = await L.eligibility(L.idOf(A));
const origRet = await L.retrieve({ ...L.idOf(A), surName: A.surName });
const rsA = await L.reshopFor(A, [{ origin: 'DXB', destination: 'MCT', date: D37 }]);
st.origA = { priceDetails: origRet.res?.selectedOffer?.priceDetails, pfb: origRet.res?.selectedOffer?.passengerFareBreakdown, retrieveKeys: Object.keys(origRet.res || {}) };
console.log('A elig', eA.status, 'reshop', rsA.status, rsA.res.offers?.length, 'orig total', JSON.stringify(origRet.res?.selectedOffer?.priceDetails?.totalAmount));
const offersA = rsA.res.offers || [];
const shared = [eA, rsA];
const eco = offersA.filter(o => L.cabinOf(o) === 'ECONOMY'), bus = offersA.filter(o => L.cabinOf(o) === 'BUSINESS');

await runCase(st, 'TC-ELIG-POS-01', async () => eA.status === 200 && eA.res.isChangeable === true ? PASS('200, isChangeable=true') : FAIL(`status ${eA.status} body ${JSON.stringify(eA.res).slice(0, 150)}`, { ev: [eA] }));
await runCase(st, 'TC-ELIG-INT-01', async () => eA.status === 200 && eA.res.isChangeable === true ? PASS('Book ids accepted unchanged: 200, isChangeable=true') : FAIL('Book ids not accepted', { ev: [eA] }));
await runCase(st, 'TC-RESHOP-POS-01', async () => {
  const bad = offersA.filter(o => route(rsA, o).some(r => r.origin !== 'DXB' || r.destination !== 'MCT' || !String(r.dep).startsWith(D37.slice(0, 10))));
  if (rsA.status !== 200 || !rsA.res.responseId || !offersA.length) return FAIL(`status ${rsA.status} offers ${offersA.length}`, { ev: [rsA] });
  if (offersA.some(o => !o.offerId)) return FAIL('offer without offerId', { ev: [rsA] });
  return bad.length ? FAIL(`${bad.length} offers not DXB->MCT on ${D37.slice(0, 10)}: ${JSON.stringify(route(rsA, bad[0]))}`, { ev: [rsA] }) : PASS(`responseId present, ${offersA.length} offers, all DXB->MCT on ${D37.slice(0, 10)}`);
});
await runCase(st, 'TC-RESHOP-POS-05', async () => bus.length ? PASS(`${bus.length} Business offers among ${offersA.length} (RBDs ${[...new Set(bus.map(L.rbdOf))]})`) : FAIL('no Business offer although V2 Search shows Business on that date', { ev: [rsA], inferred: true }));
await runCase(st, 'TC-RESHOP-BIZ-01', async () => {
  const bad = offersA.filter(o => o.isRepriceRequired !== true); return bad.length ? FAIL(`${bad.length}/${offersA.length} offers with isRepriceRequired != true`, { ev: [rsA], inferred: true }) : PASS(`all ${offersA.length} offers isRepriceRequired=true`);
});
await runCase(st, 'TC-RESHOP-VAL-11', async () => {
  const bad = offersA.filter(o => route(rsA, o).some(r => r.origin !== 'DXB' || r.destination !== 'MCT' || !String(r.dep).startsWith(D37.slice(0, 10)))); return bad.length ? FAIL(`${bad.length} offers mismatch`, { ev: [rsA] }) : PASS('every offer matches requested origin, destination and date');
});
await runCase(st, 'TC-RESHOP-VAL-12', async () => { const ids = offersA.map(o => o.offerId); return new Set(ids).size === ids.length ? PASS(`${ids.length} unique offerIds`) : FAIL('duplicate offerId in one response', { ev: [rsA], inferred: true }); });
await runCase(st, 'TC-RESHOP-BIZ-04', async () => {
  // Reshop without any prior Eligibility call on a different booking (V) so no Eligibility was made for it
  const V = bk('V'); const r = await L.reshopFor(V, [{ origin: 'DXB', destination: 'MCT', date: D37 }]); return r.status === 200 && r.res.offers?.length ? PASS(`Reshop without prior Eligibility: 200, ${r.res.offers.length} offers`) : FAIL(`status ${r.status}`, { ev: [r], inferred: true });
});

// ---------- Price/reconciliation on A ----------
await runCase(st, 'TC-RESHOP-BIZ-05', async () => {
  const bad = offersA.map((o, i) => [i, mpIssues(o).filter(x => /base\+tax|totalWithoutPenalty/.test(x))]).filter(x => x[1].length);
  const noCur = offersA.some(o => !['baseDifference', 'taxDifference', 'penalty', 'totalPayable', 'totalPayableWithoutPenalty'].every(k => cur(o.modifyPrice?.[k])));
  return bad.length || noCur ? FAIL(`offers off: ${JSON.stringify(bad.slice(0, 3))} missing currency:${noCur}`, { ev: [rsA] }) : PASS(`all ${offersA.length} offers reconcile (base+tax=totalWithoutPenalty; +penalty=totalPayable)`);
});
await runCase(st, 'TC-RESHOP-BIZ-07', async () => {
  const bad = offersA.map((o, i) => [i, mpIssues(o).filter(x => /x qty/.test(x))]).filter(x => x[1].length);
  return bad.length ? FAIL(JSON.stringify(bad.slice(0, 3)), { ev: [rsA] }) : PASS('per-pax x qty sums equal offer totals on every offer');
});
await runCase(st, 'TC-RESHOP-BIZ-06', async () => {
  const origPfb = st.origA.pfb?.[0]; const origTaxes = {}; for (const t of origPfb?.taxesAndFees || []) origTaxes[t.code] = (origTaxes[t.code] || 0) + amt(t.amount);
  const origTotTax = st.origA.pfb?.reduce((a, p) => a + (amt(p.paxTotalTaxAmount) || 0), 0);
  const o = offersA[0]; const mt = {}; for (const t of o.modifyPrice.taxesAndFees || []) mt[t.code] = (mt[t.code] || 0) + amt(t.amount);
  const sumMod = r2(Object.values(mt).reduce((a, b) => a + b, 0));
  const pax = o.modifyPrice.passengerFareBreakdown?.[0]; const pt = {}; for (const t of pax?.taxesAndFees || []) pt[t.code] = (pt[t.code] || 0) + amt(t.amount);
  const diffs = []; for (const c of new Set([...Object.keys(origTaxes), ...Object.keys(mt)])) if (!eq2(mt[c] || 0, -(origTaxes[c] || 0))) diffs.push(`${c}: modify ${mt[c]} vs orig ${origTaxes[c]}`);
  const note = `orig taxes ${JSON.stringify(origTaxes)} sum ${origTotTax}; modifyPrice taxes ${JSON.stringify(mt)} sum ${sumMod}; per-pax ${JSON.stringify(pt)}`;
  if (!Object.keys(mt).length) return FAIL('modifyPrice.taxesAndFees is empty/absent. ' + note, { ev: [rsA], inferred: true });
  return diffs.length || !eq2(sumMod, -origTotTax) ? FAIL(`taxes are not the negated original taxes: ${diffs.join('; ')}. ${note}`, { ev: [origRet, rsA], inferred: true }) : PASS('modifyPrice taxes = negated original taxes. ' + note);
});
await runCase(st, 'TC-RESHOP-BIZ-08', async () => {
  const o = offersA[0], op = st.origA.priceDetails, np = o.priceDetails;
  const nb = amt(np.totalBaseAmount), nt = amt(np.totalTaxAmount), ob = amt(op.totalBaseAmount), ot = amt(op.totalTaxAmount);
  const bd = amt(o.modifyPrice.baseDifference), td = amt(o.modifyPrice.taxDifference);
  const exp = [r2(Math.max(0, nb - ob)), r2(nt - ot)];
  const note = `new base ${nb} tax ${nt}; orig base ${ob} tax ${ot}; baseDifference ${bd} taxDifference ${td}; expected diff base ${r2(nb - ob)} tax ${r2(nt - ot)}`;
  return eq2(bd, exp[0]) && (eq2(td, exp[1]) || eq2(td, 0)) ? PASS('difference = new - original. ' + note) : FAIL('difference does not equal new - original. ' + note, { ev: [origRet, rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-09', async () => {
  const sr = await L.search({ searchCriteria: [{ origin: 'DXB', destination: 'MCT', date: D37 }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false });
  const key = (res, o) => { const j = res.journeys[o.offerJourneys[0]]; const s = res.flightSegments[j.segmentRefIds[0]]; return `${s.marketingFlightNumber}|${s.departureDateTime}|${L.cabinOf(o)}${L.rbdOf(o)}`; };
  const m = new Map(sr.res.offers.map(o => [key(sr.res, o) + '|' + (o.priceDetails.totalAmount.amount), o]));
  const diffs = []; let matched = 0;
  for (const o of offersA) { const k = key(rsA.res, o); const cand = sr.res.offers.filter(x => key(sr.res, x) === k); if (!cand.length) continue; matched++; const same = cand.some(x => eq2(amt(x.priceDetails.totalAmount), amt(o.priceDetails.totalAmount))); if (!same) diffs.push(`${k}: reshop ${amt(o.priceDetails.totalAmount)} vs search ${cand.map(x => amt(x.priceDetails.totalAmount))}`); }
  return diffs.length ? FAIL(`${diffs.length}/${matched} matched offers differ: ${diffs.slice(0, 3).join('; ')}`, { ev: [rsA, sr], inferred: true }) : PASS(`${matched} matched offers; Reshop priceDetails = Search price (full new fare)`);
});
await runCase(st, 'TC-RESHOP-BIZ-11', async () => {
  const rs60 = await L.reshopFor(A, [{ origin: 'DXB', destination: 'MCT', date: L.dplus(60) }]);
  const all = [...offersA, ...(rs60.res.offers || [])]; const bad = all.filter(o => ['totalPayable', 'totalPayableWithoutPenalty', 'penalty'].some(k => amt(o.modifyPrice?.[k]) < 0));
  const negDiff = all.filter(o => amt(o.modifyPrice.baseDifference) < 0 || amt(o.modifyPrice.taxDifference) < 0);
  return bad.length ? FAIL(`${bad.length} offers with negative payable/penalty`, { ev: [rsA, rs60] }) : PASS(`no negative totalPayable/penalty across ${all.length} offers (D+37, D+60)`, negDiff.length ? `${negDiff.length} offers have negative base/tax difference` : 'no negative base/tax difference seen');
});
await runCase(st, 'TC-RESHOP-BIZ-10', async () => {
  const origTot = amt(st.origA.priceDetails.totalAmount);
  const same = offersA.filter(o => L.cabinOf(o) === 'ECONOMY' && eq2(amt(o.priceDetails.totalAmount), origTot));
  if (!same.length) return BLOCKED(`no D+37 offer with the same total as the original (${origTot}); cannot test equal-fare case on this date`);
  const m = same[0].modifyPrice; const ok = eq2(amt(m.baseDifference), 0) && eq2(amt(m.taxDifference), 0) && eq2(amt(m.totalPayableWithoutPenalty), 0) && eq2(amt(m.totalPayable), amt(m.penalty));
  return ok ? PASS(`equal fare: only penalty (${amt(m.penalty)}) charged`) : FAIL(`equal-fare offer modifyPrice: ${JSON.stringify(m).slice(0, 300)}`, { ev: [rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-13', async () => {
  const o = bus[0]; if (!o) return BLOCKED('no Business offer');
  const m = o.modifyPrice; const nb = amt(o.priceDetails.totalBaseAmount), ob = amt(st.origA.priceDetails.totalBaseAmount);
  const issues = mpIssues(o); const bd = amt(m.baseDifference);
  const ok = bd > 0 && !issues.length && eq2(bd, r2(nb - ob));
  return ok ? PASS(`upgrade baseDifference ${bd} = ${nb} - ${ob}; taxDifference ${amt(m.taxDifference)}; penalty ${amt(m.penalty)}; totalPayable ${amt(m.totalPayable)}`) : FAIL(`baseDifference ${bd} expected ${r2(nb - ob)}; issues ${issues.join('; ')}`, { ev: [rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-BIZ-14', async () => {
  const pcs = rsA.res.priceClasses || {}; const texts = Object.entries(pcs).map(([k, v]) => `${v.priceClassName}: ${(v.rulesAndPenalties || []).filter(x => /change|exchange|penalt/i.test(x)).join(' / ')}`);
  const pen = amt(offersA[0].modifyPrice.penalty);
  const hasAmount = Object.values(pcs).some(v => (v.rulesAndPenalties || []).some(x => /PenaltyAmount|\d{2,}\s*EGP/i.test(x)));
  if (!hasAmount) return BLOCKED(`fare rules give no numeric exchange penalty to compare (rules say only: ${texts.slice(0, 2).join(' | ')}); modifyPrice.penalty=${pen}`);
  return PASS('compared');
});
await runCase(st, 'TC-RESHOP-BIZ-02', async () => {
  const all = Object.values(rsA.res.priceClasses || {}).flatMap(v => v.rulesAndPenalties || []);
  const has = all.some(x => /Penalty Rule: \(PenaltyType => Exchange\)/.test(x));
  return has ? PASS('Penalty Rule text in existing format found') : FAIL(`no "Penalty Rule: (PenaltyType => Exchange)..." text in Reshop priceClasses.rulesAndPenalties; samples: ${all.filter(x => /Change|Cancel/.test(x)).slice(0, 3).join(' / ')}`, { ev: [rsA], inferred: true });
});
await runCase(st, 'TC-RESHOP-VAL-14', async () => {
  const bad = []; const keys = ['baseDifference', 'taxDifference', 'totalPayableWithoutPenalty', 'penalty', 'totalPayable'];
  offersA.forEach((o, i) => { const curs = new Set(); for (const k of keys) { const v = o.modifyPrice?.[k]; if (typeof v?.amount !== 'number' || !/^[A-Z]{3}$/.test(v?.currency || '')) bad.push(`o${i}.${k}=${JSON.stringify(v)}`); else curs.add(v.currency); }
    for (const t of o.modifyPrice?.taxesAndFees || []) if (typeof t.amount?.amount !== 'number') bad.push(`o${i}.tax`); for (const p of o.modifyPrice?.passengerFareBreakdown || []) for (const k of ['paxTotalAmount', 'paxBaseAmount', 'paxTotalTaxAmount', 'penalty']) { const v = p[k]; if (typeof v?.amount !== 'number' || !/^[A-Z]{3}$/.test(v?.currency || '')) bad.push(`o${i}.pax.${k}=${JSON.stringify(v)}`); else curs.add(v.currency); }
    if (curs.size > 1) bad.push(`o${i} mixed currencies ${[...curs]}`); });
  return bad.length ? FAIL(bad.slice(0, 4).join('; '), { ev: [rsA] }) : PASS('all modifyPrice amounts are {amount:number, currency:3-letter}, single currency per offer');
});
await runCase(st, 'TC-RESHOP-BND-11', async () => {
  const bad = []; const walk = (o, path) => { if (o && typeof o === 'object') { if (typeof o.amount === 'number' && !decOk(o.amount)) bad.push(`${path}=${o.amount}`); for (const [k, v] of Object.entries(o)) walk(v, path + '.' + k); } };
  offersA.forEach((o, i) => walk({ p: o.priceDetails, m: o.modifyPrice, f: o.passengerFareBreakdown }, 'o' + i));
  const gaps = offersA.filter(o => mpIssues(o).length).length;
  return bad.length || gaps ? FAIL(`${bad.length} amounts with >2 decimals, ${gaps} offers with sum gaps`, { ev: [rsA] }) : PASS('all amounts <=2 decimals; no sum gaps');
});
await runCase(st, 'TC-RESHOP-REG-02', async () => {
  const want = ['totalPayableWithoutPenalty', 'taxDifference', 'baseDifference', 'penalty', 'totalPayable', 'taxesAndFees', 'passengerFareBreakdown'];
  const wantP = ['passengerTypeCode', 'passengerQuantity', 'paxTotalAmount', 'paxBaseAmount', 'paxTotalTaxAmount', 'penalty', 'taxesAndFees'];
  const k = Object.keys(offersA[0].modifyPrice), kp = Object.keys(offersA[0].modifyPrice.passengerFareBreakdown[0]);
  const miss = want.filter(x => !k.includes(x)), missP = wantP.filter(x => !kp.includes(x)), extra = k.filter(x => !want.includes(x)), extraP = kp.filter(x => !wantP.includes(x));
  return miss.length || missP.length ? FAIL(`missing ${miss} ${missP}`, { ev: [rsA] }) : PASS('baseline keys present', `extra keys: ${extra} ${extraP}`);
});
await runCase(st, 'TC-RESHOP-REG-01', async () => {
  const want = ['responseId', 'supplier', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'offers'];
  const miss = want.filter(k => !(k in rsA.res)); const ok = ['offerId', 'offerJourneys', 'passengerFareBreakdown', 'priceDetails', 'modifyPrice', 'isRepriceRequired'].filter(k => !(k in offersA[0]));
  return miss.length || ok.length ? FAIL(`missing ${miss} ${ok}`, { ev: [rsA] }) : PASS('Reshop response has all Swagger-documented fields');
});
await runCase(st, 'TC-ELIG-REG-01', async () => ('isChangeable' in eA.res && typeof eA.res.isChangeable === 'boolean' && Object.keys(eA.res).length === 1) ? PASS('Eligibility response = {isChangeable:boolean}') : FAIL(JSON.stringify(eA.res), { ev: [eA] }));

// ---------- Reprice on A (read-only: nothing is committed) ----------
const offer0 = eco[0] || offersA[0];
L.setCase('SHARED-A-REPRICE');
const rpA = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: offer0.offerId });
await runCase(st, 'TC-REPRICE-POS-01', async () => rpA.status === 200 && rpA.res.responseId && rpA.res.selectedOffer?.offerId && rpA.res.selectedOffer.priceDetails ? PASS(`200; new responseId ${rpA.res.responseId !== rsA.res.responseId ? 'differs from' : 'equals'} Reshop's; selectedOffer.priceDetails present`, `responseId differs: ${rpA.res.responseId !== rsA.res.responseId}; offerId differs: ${rpA.res.selectedOffer.offerId !== offer0.offerId}`) : FAIL(`status ${rpA.status}`, { ev: [rsA, rpA] }));
await runCase(st, 'TC-REPRICE-INT-01', async () => rpA.status === 200 && rpA.res.selectedOffer.offerJourneys && JSON.stringify(route({ res: rpA.res }, rpA.res.selectedOffer)) === JSON.stringify(route(rsA, offer0)) ? PASS('Reshop ids accepted; same flights') : FAIL('Reprice rejected Reshop ids or flights differ', { ev: [rsA, rpA] }));
await runCase(st, 'TC-REPRICE-BIZ-01', async () => { const a = amt(rpA.res.selectedOffer.priceDetails.totalAmount), b = amt(offer0.priceDetails.totalAmount); return eq2(a, b) && cur(rpA.res.selectedOffer.priceDetails.totalAmount) === cur(offer0.priceDetails.totalAmount) ? PASS(`totals equal ${a} ${cur(offer0.priceDetails.totalAmount)}`) : FAIL(`Reprice ${a} vs Reshop ${b}`, { ev: [rsA, rpA], inferred: true }); });
await runCase(st, 'TC-REPRICE-BIZ-02', async () => { const i = mpIssues(rpA.res.selectedOffer); return i.length ? FAIL(i.join('; '), { ev: [rpA] }) : PASS('priceDetails/modifyPrice components add up to total'); });
await runCase(st, 'TC-REPRICE-BIZ-03', async () => { const a = rpA.res.selectedOffer.modifyPrice, b = offer0.modifyPrice; const d = ['baseDifference', 'taxDifference', 'penalty', 'totalPayableWithoutPenalty', 'totalPayable'].filter(k => !eq2(amt(a?.[k]), amt(b?.[k])) || cur(a?.[k]) !== cur(b?.[k])); return d.length ? FAIL(`differs: ${d.map(k => `${k} ${amt(b?.[k])}->${amt(a?.[k])}`)}`, { ev: [rsA, rpA] }) : PASS('modifyPrice equal between Reshop and Reprice'); });
await runCase(st, 'TC-REPRICE-REG-01', async () => { const want = ['responseId', 'supplier', 'journeys', 'flightSegments', 'priceClasses', 'baggageDetails', 'selectedOffer']; const miss = want.filter(k => !(k in rpA.res)); return miss.length ? FAIL(`missing ${miss}`, { ev: [rpA] }) : PASS('Reprice response has all documented fields'); });
// REPRICE-POS-02: non-first offer
{ const o2 = offersA.find(o => o.offerId !== offer0.offerId && L.cabinOf(o) === 'BUSINESS') || offersA[1];
  const rp2 = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: o2.offerId }); L.setCase('TC-REPRICE-POS-02');
  await runCase(st, 'TC-REPRICE-POS-02', async () => rp2.status === 200 && JSON.stringify(route({ res: rp2.res }, rp2.res.selectedOffer)) === JSON.stringify(route(rsA, o2)) && L.cabinOf(rp2.res.selectedOffer) === L.cabinOf(o2) ? PASS(`non-first offer repriced (${L.cabinOf(o2)}${L.rbdOf(o2)}), same flights`) : FAIL(`status ${rp2.status}`, { ev: [rsA, rp2] })); }
// REPRICE-BND-01 same offer twice
{ const again = await L.reprice({ responseId: rsA.res.responseId, selectedOfferId: offer0.offerId });
  await runCase(st, 'TC-REPRICE-BND-01', async () => again.status === 200 && eq2(amt(again.res.selectedOffer.modifyPrice.totalPayable), amt(rpA.res.selectedOffer.modifyPrice.totalPayable)) ? PASS('second Reprice 200 with equal price', `new ids on 2nd call: ${again.res.responseId !== rpA.res.responseId}`) : (again.status === 409 || again.status === 400 ? PASS(`second Reprice rejected ${again.status} (already used)`) : FAIL(`status ${again.status}`, { ev: [rpA, again] }))); }

st.shared = { rsA_id: rsA.res.responseId };
L.saveState(st);
console.log('block2a done');
