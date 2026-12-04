// RiyadhAir ne7 retest + price/flag audit + passenger/itinerary matrix, 2026-12-04.
// Usage (from reissue/harness/rx):  node retest_20261204.mjs <batch>   batch = core | rtmc | pax | probe
// Env set by the caller: NDC_STATE (separate 2026-12-04 state file), NDC_LOG, NDC_PNR_LOG_PREVIOUS.
// Every result goes to st.retest[id]; every audited chain to st.audit[flow]. Evidence files are masked (L.mask).
import fs from 'node:fs';
import path from 'node:path';
import { L, st, bk, book, retr, tk, errOf, bodyText, noData, pick, ECO, BUS, crit, famOf, cabinOf, flightKey, journeysOf, segs, mpIssues, save, note, sleep, EV_DIR, MAIN } from './cfg.mjs';
const { amt, r2, eq2 } = L;
const OUT = path.join(EV_DIR, 'retest-2026-12-04'); fs.mkdirSync(OUT, { recursive: true });
st.retest ||= {}; st.audit ||= {}; st.meta ||= {}; st.meta.chains ||= {};
const BATCH = process.argv[2] || 'core';
const day = (k) => L.dplus(k).slice(0, 10);
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const short = (route) => route.split('/').pop();

// ---------- recording ----------
function evidence(id, calls) {
  const cs = calls.filter(Boolean);
  fs.writeFileSync(path.join(OUT, `${id}.masked.json`), JSON.stringify(cs.map(c => L.mask({ n: c.n, at: c.at, route: c.route, status: c.status, correlationId: c.correlationId, req: c.req, res: c.res })), null, 1));
  return cs;
}
function rec(id, result, noteTxt, calls = [], extra = {}) {
  const cs = evidence(id, calls);
  st.retest[id] = { id, result, note: L.maskText(noteTxt), http: cs.map(c => `${short(c.route)} ${c.status}`), cids: cs.map(c => `${short(c.route)}=${c.correlationId}`), at: new Date().toISOString(), evidence: `reissue/evidence/riyadhair-${L.ENV_TAG}/retest-2026-12-04/${id}.masked.json`, ...extra };
  save(); console.log(`[${result}] ${id} :: ${L.maskText(noteTxt)}`.slice(0, 400));
}

// ---------- price-class / flag extraction ----------
const segOf = (res, id) => res?.flightSegments?.[id] || res?.flightSegments?.['DMS' + id] || Object.entries(res?.flightSegments || {}).find(([k]) => k.endsWith(id))?.[1];
const segTxt = (s) => s ? `${s.origin}-${s.destination} ${s.marketingCarrierCode}${s.marketingFlightNumber} ${String(s.departureDateTime).slice(0, 16)}` : '?';
const SD_KNOWN = new Set(['segmentRefId', 'priceClassRefId', 'baggageDetailsRefId', 'cabinCode', 'rbd']);
function flagsOf(res, o) {
  if (!res || !o) return null;
  const issues = []; const extraKeys = new Set();
  const seg = (o.passengerFareBreakdown || []).flatMap(p => (p.segmentDetails || []).map(sd => {
    Object.keys(sd).filter(k => !SD_KNOWN.has(k)).forEach(k => extraKeys.add(k));
    const fs_ = segOf(res, sd.segmentRefId), pc = res.priceClasses?.[sd.priceClassRefId], bg = res.baggageDetails?.[sd.baggageDetailsRefId];
    if (!fs_) issues.push(`segmentRefId ${String(sd.segmentRefId).slice(0, 12)} not in flightSegments`);
    if (!pc) issues.push(`priceClassRefId ${sd.priceClassRefId} not in priceClasses`);
    if (!bg) issues.push(`baggageDetailsRefId ${String(sd.baggageDetailsRefId).slice(0, 16)} not in baggageDetails`);
    if (!sd.cabinCode) issues.push(`${p.passengerTypeCode} cabinCode empty`); if (!sd.rbd) issues.push(`${p.passengerTypeCode} rbd empty`);
    return { pax: p.passengerTypeCode, seg: segTxt(fs_), cabin: sd.cabinCode, rbd: sd.rbd, priceClass: pc?.priceClassName ?? null, fareDescription: pc?.fareDescription ?? null,
      rules: pc?.rulesAndPenalties ?? null, carryOn: bg?.carryOnBaggage ?? null, checkIn: bg?.checkInBaggage ?? null, fareBasis: sd.fareBasisCode ?? sd.fareBasis ?? null };
  }));
  for (const j of journeysOf(res, o)) for (const s of j.segmentRefIds || []) if (!segOf(res, s)) issues.push(`journey segmentRefId ${String(s).slice(0, 12)} not in flightSegments`);
  return { refundability: o.refundability, canBeHeld: o.canBeHeld, isRepriceRequired: o.isRepriceRequired, seg, extraKeys: [...extraKeys], issues: [...new Set(issues)] };
}
// One comparable signature per (pax type, segment): the flags that must survive a step unchanged.
const flagSig = (f) => (f?.seg || []).map(s => `${s.pax}|${s.seg}|${s.cabin}|${s.rbd}|${s.priceClass}|${s.fareDescription}|${s.checkIn}|${s.carryOn}|${JSON.stringify(s.rules)}`).sort();

// ---------- price math ----------
function priceIssues(o, paxCount) {
  const out = []; if (!o) return ['no offer'];
  const pd = o.priceDetails; if (!pd) return ['no priceDetails'];
  const tot = amt(pd.totalAmount), base = amt(pd.totalBaseAmount), tax = amt(pd.totalTaxAmount);
  const anc = amt(pd.totalAncillariesAmount) || 0;
  if (!eq2(r2(base + tax), tot) && !eq2(r2(base + tax + anc), tot)) out.push(`priceDetails base ${base} + tax ${tax} != total ${tot}`);
  const tl = (pd.taxesAndFees || []).reduce((a, x) => a + (amt(x.amount) || 0), 0);
  if ((pd.taxesAndFees || []).length && !eq2(r2(tl), tax)) out.push(`sum(priceDetails.taxesAndFees) ${r2(tl)} != totalTaxAmount ${tax}`);
  for (const [k, v] of Object.entries({ tot, base, tax })) if (typeof v === 'number' && Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) out.push(`${k} ${v} has more than 2 decimals`);
  const pfb = o.passengerFareBreakdown || [];
  for (const p of pfb) {
    const pt = amt(p.paxTotalAmount), pb = amt(p.paxBaseAmount), px = amt(p.paxTotalTaxAmount);
    if (!eq2(r2(pb + px), pt)) out.push(`${p.passengerTypeCode} paxBase ${pb} + paxTax ${px} != paxTotal ${pt}`);
    const ptl = (p.taxesAndFees || []).reduce((a, x) => a + (amt(x.amount) || 0), 0);
    if ((p.taxesAndFees || []).length && !eq2(r2(ptl), px)) out.push(`${p.passengerTypeCode} sum(taxesAndFees) ${r2(ptl)} != paxTotalTaxAmount ${px}`);
  }
  // Per-passenger rows (passengerRefId) are summed as they are; per-type rows are multiplied by the booked count of that type.
  const perPax = pfb.some(p => p.passengerRefId);
  const mult = (p) => perPax ? 1 : (p.passengerQuantity ?? paxCount?.[p.passengerTypeCode] ?? 1);
  const sumT = r2(pfb.reduce((a, p) => a + (amt(p.paxTotalAmount) || 0) * mult(p), 0)), sumB = r2(pfb.reduce((a, p) => a + (amt(p.paxBaseAmount) || 0) * mult(p), 0));
  if (pfb.length && !eq2(sumT, tot) && !eq2(r2(sumT + anc), tot)) out.push(`sum(paxTotal x count) ${sumT} != priceDetails.totalAmount ${tot}`);
  if (pfb.length && !eq2(sumB, base)) out.push(`sum(paxBase x count) ${sumB} != totalBaseAmount ${base}`);
  const types = new Set(pfb.map(p => p.passengerTypeCode));
  for (const [ty, n] of Object.entries(paxCount || {})) if (n > 0 && !types.has(ty)) out.push(`no passengerFareBreakdown row for ${ty}`);
  if (perPax) for (const [ty, n] of Object.entries(paxCount || {})) { const c = pfb.filter(p => p.passengerTypeCode === ty).length; if (n > 0 && c !== n) out.push(`${c} ${ty} rows for ${n} ${ty} passengers`); }
  const curs = new Set(JSON.stringify(o).match(/"currency":"([A-Z]{3})"/g) || []); if (curs.size > 1) out.push(`mixed currencies ${[...curs].join(',')}`);
  if (o.modifyPrice) {
    out.push(...mpIssues(o).map(x => 'modifyPrice: ' + x));
    const mtl = (o.modifyPrice.taxesAndFees || []).reduce((a, x) => a + (amt(x.amount) || 0), 0);
    if ((o.modifyPrice.taxesAndFees || []).length && !eq2(r2(mtl), amt(o.modifyPrice.taxDifference))) out.push(`modifyPrice: sum(taxesAndFees) ${r2(mtl)} != taxDifference ${amt(o.modifyPrice.taxDifference)}`);
  }
  return out;
}
const money = (o) => o ? { total: amt(o.priceDetails?.totalAmount), base: amt(o.priceDetails?.totalBaseAmount), tax: amt(o.priceDetails?.totalTaxAmount), anc: amt(o.priceDetails?.totalAncillariesAmount) ?? null,
  ...(o.modifyPrice ? { baseDiff: amt(o.modifyPrice.baseDifference), taxDiff: amt(o.modifyPrice.taxDifference), penalty: amt(o.modifyPrice.penalty), payNoPen: amt(o.modifyPrice.totalPayableWithoutPenalty), payable: amt(o.modifyPrice.totalPayable) } : {}) } : null;
function cmpMoney(a, b, keys) { const ma = money(a), mb = money(b); return keys.filter(k => ma?.[k] != null && mb?.[k] != null && !eq2(ma[k], mb[k])).map(k => `${k} ${ma[k]} -> ${mb[k]}`); }
const taxMap = (list) => { const m = {}; for (const x of list || []) m[x.code] = r2((m[x.code] || 0) + (amt(x.amount) || 0)); return m; };

/** Audit one step of a flow. */
function step(flow, name, call, offer, paxCount, ctx = {}) {
  const f = flagsOf(call?.res, offer), pi = offer ? priceIssues(offer, paxCount) : [];
  const s = { step: name, at: call?.at, http: call?.status, cid: call?.correlationId, money: money(offer), flags: f, priceIssues: pi, ...ctx };
  (st.audit[flow] ||= { steps: [], cross: [] }).steps.push(s); return s;
}
function cross(flow, label, issues) { (st.audit[flow] ||= { steps: [], cross: [] }).cross.push({ label, issues }); return issues; }

// ---------- booking with Search/FareConfirm/Book audit ----------
async function bookAudited(key, opts, flow) {
  const before = L.calls.length; const b = await book(key, opts);
  const cs = L.calls.slice(before); const s = cs.find(c => /Search$/.test(c.route)), fc = cs.find(c => /FareConfirm$/.test(c.route)), bkc = cs.find(c => /Book$|Hold$/.test(c.route)), rt = cs.filter(c => /Retrieve$/.test(c.route)).pop();
  st.meta.bookCalls ||= {}; st.meta.bookCalls[key] = cs.map(c => ({ route: short(c.route), status: c.status, cid: c.correlationId, at: c.at }));
  if (!b) { evidence(`ARRANGE-${key}`, cs); return null; }
  const so = s?.res?.offers?.find(o => o.offerId === fc?.req?.selectedOfferId);
  const s1 = step(flow, 'Search (chosen offer)', s, so, opts.pax), s2 = step(flow, 'FareConfirm', fc, fc?.res?.selectedOffer, opts.pax), s3 = step(flow, 'Book', bkc, bkc?.res?.selectedOffer, opts.pax), s4 = step(flow, 'Retrieve after Book', rt, rt?.res?.selectedOffer, opts.pax);
  cross(flow, 'Search -> FareConfirm price', cmpMoney(so, fc?.res?.selectedOffer, ['total', 'base', 'tax']));
  cross(flow, 'FareConfirm -> Retrieve after Book price', cmpMoney(fc?.res?.selectedOffer, rt?.res?.selectedOffer, ['total', 'base', 'tax']));
  cross(flow, 'Search -> Retrieve after Book flags', diffSig(s1.flags, s4.flags));
  b.orig = { money: money(rt?.res?.selectedOffer), taxes: taxMap(rt?.res?.selectedOffer?.priceDetails?.taxesAndFees), fam: s4.flags?.seg?.[0]?.priceClass, flags: s4.flags };
  save(); return b;
}
function diffSig(fa, fb) {
  if (!fa || !fb) return ['flags missing on one side'];
  const a = flagSig(fa), b = flagSig(fb), A = new Set(a), B = new Set(b);
  return [...a.filter(x => !B.has(x)).map(x => `only before: ${x}`), ...b.filter(x => !A.has(x)).map(x => `only after: ${x}`)].slice(0, 8);
}

// ---------- audited reissue chain ----------
const tw = (o) => amt(o?.modifyPrice?.totalPayableWithoutPenalty);
async function reissue(id, key, criteria, pickFn, { flow, label, expectSegs = [], keepSegs = [], skipEl = false } = {}) {
  const b = bk(key); flow ||= `${key}:${id}`; L.setCase(id);
  const pax = b.pax;
  const before = await retr(b); const el = skipEl ? null : await L.eligibility(L.idOf(b));
  const rs = await L.reshopFor(b, criteria);
  const offer = rs.status === 200 ? pickFn(rs.res) : null;
  const c = { b, before, el, rs, offer, flow, calls: [before, el, rs] };
  step(flow, 'Retrieve before reissue', before, before.res?.selectedOffer, pax);
  if (el) step(flow, 'Eligibility', el, null, pax, { isChangeable: el.res?.isChangeable });
  if (!offer) { c.fail = `no matching offer (Reshop ${t(rs)}; ${rs.res?.offers?.length ?? 0} offers)`; return c; }
  const sRs = step(flow, 'Reshop (chosen offer)', rs, offer, pax);
  const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId }); c.rp = rp; c.calls.push(rp);
  if (rp.status !== 200) { c.fail = `Reprice ${t(rp)}`; return c; }
  const sRp = step(flow, 'Reprice', rp, rp.res.selectedOffer, pax);
  const ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); c.ex = ex; c.calls.push(ex);
  if (ex.status !== 200) { c.fail = `Exchange ${t(ex)}`; return c; }
  const sEx = step(flow, 'Exchange', ex, ex.res.selectedOffer, pax);
  if (ex.res?.bookingToken && ex.res.bookingToken !== b.bookingToken) { b.bookingToken = ex.res.bookingToken; note(key, `${id}: bookingToken replaced by the Exchange response`); }
  const after = await retr(b); c.after = after; c.calls.push(after);
  const sAf = step(flow, 'Retrieve after Exchange', after, after.res?.selectedOffer, pax);
  // cross-step checks
  c.x = {
    rsRp: cross(flow, 'Reshop -> Reprice (price)', cmpMoney(offer, rp.res.selectedOffer, ['total', 'base', 'tax', 'baseDiff', 'taxDiff', 'penalty', 'payNoPen', 'payable'])),
    rpEx: cross(flow, 'Reprice -> Exchange (amount charged)', cmpMoney(rp.res.selectedOffer, ex.res.selectedOffer, ['total', 'base', 'tax', 'baseDiff', 'taxDiff', 'penalty', 'payNoPen', 'payable'])),
    exAf: cross(flow, 'Exchange -> Retrieve after (new ticket price)', cmpMoney(ex.res.selectedOffer, after.res?.selectedOffer, ['total', 'base', 'tax'])),
    fRsRp: cross(flow, 'Reshop -> Reprice (flags)', diffSig(sRs.flags, sRp.flags)),
    fRpEx: cross(flow, 'Reprice -> Exchange (flags)', diffSig(sRp.flags, sEx.flags)),
    fExAf: cross(flow, 'Exchange -> Retrieve after (flags)', diffSig(sEx.flags, sAf.flags)),
  };
  // difference arithmetic vs the ticket being replaced
  const om = money(before.res?.selectedOffer), nm = money(rp.res.selectedOffer);
  c.x.diff = cross(flow, 'modifyPrice difference vs (new - replaced ticket)', [
    !eq2(nm.baseDiff, r2(nm.base - om.base)) && !(nm.baseDiff === 0 && nm.base < om.base) ? `baseDifference ${nm.baseDiff} != new base ${nm.base} - old base ${om.base} = ${r2(nm.base - om.base)}` : null,
    !eq2(nm.taxDiff, r2(nm.tax - om.tax)) && !(nm.taxDiff === 0 && nm.tax < om.tax) ? `taxDifference ${nm.taxDiff} != new tax ${nm.tax} - old tax ${om.tax} = ${r2(nm.tax - om.tax)}` : null].filter(Boolean));
  const oT = taxMap(before.res?.selectedOffer?.priceDetails?.taxesAndFees), nT = taxMap(rp.res.selectedOffer?.priceDetails?.taxesAndFees), mT = taxMap(rp.res.selectedOffer?.modifyPrice?.taxesAndFees);
  c.taxes = { replaced: oT, new: nT, modifyPrice: mT };
  c.x.taxCode = cross(flow, 'modifyPrice.taxesAndFees per code vs (new - replaced)', [...new Set([...Object.keys(oT), ...Object.keys(nT), ...Object.keys(mT)])]
    .filter(k => !eq2(mT[k] || 0, r2((nT[k] || 0) - (oT[k] || 0))) && !(mT[k] == null && eq2(nT[k] || 0, oT[k] || 0))).map(k => `${k}: modify ${mT[k] ?? 'absent'} vs new-old ${r2((nT[k] || 0) - (oT[k] || 0))}`));
  // itinerary
  const got = segs(after.res);
  c.x.itin = cross(flow, 'itinerary after Exchange', [...expectSegs.filter(e => !got.some(g => g.startsWith(e))).map(e => `requested segment ${e} missing`), ...keepSegs.filter(e => !got.some(g => g.startsWith(e))).map(e => `unchanged segment ${e} missing/changed`)]);
  const tb = tk(before), ta = tk(after);
  c.tickets = { before: tb.length, after: ta.length, statusesAfter: [...new Set(ta.map(x => x.ticketStatus))] };
  note(key, `${id}: ${label || ''} Exchange ${ex.correlationId} paid ${money(ex.res.selectedOffer).payable}`);
  save(); return c;
}
const ecoFam = (fam) => (res) => pick(res, { cabin: ECO, fam })[0] || pick(res, { cabin: ECO })[0];
const cheapestEco = (res) => pick(res, { cabin: ECO }).sort((a, b) => amt(a.modifyPrice?.totalPayable) - amt(b.modifyPrice?.totalPayable))[0];
const summary = (c) => c.fail ? `stopped: ${c.fail}` : `Reshop ${money(c.offer).payable} -> Reprice ${money(c.rp.res.selectedOffer).payable} -> Exchange ${money(c.ex.res.selectedOffer).payable} SAR (baseDiff ${money(c.rp.res.selectedOffer).baseDiff}, taxDiff ${money(c.rp.res.selectedOffer).taxDiff}, penalty ${money(c.rp.res.selectedOffer).penalty}); Retrieve after: ${segs(c.after.res).join(' | ')} total ${money(c.after.res?.selectedOffer)?.total}; tickets ${c.tickets.before}->${c.tickets.after} (${c.tickets.statusesAfter})`;
const allX = (c) => c.x ? Object.entries(c.x).flatMap(([k, v]) => v.map(i => `${k}: ${i}`)) : [];

// ---------- void (used by cleanup inside a batch) ----------
async function voidOne(key) {
  const b = bk(key); if (!b || b.voided) return null; L.setCase('CLEANUP-' + key);
  const r = await retr(b); if (r.status !== 200) { b.voidNote = `(Retrieve ${r.status} ${errOf(r).slice(0, 60)})`; if (/cancel/i.test(errOf(r))) b.voided = true; save(); return { r }; }
  const open = tk(r).filter(x => x.ticketStatus !== 'Voided');
  if (!open.length) { b.voidNote = `(no open tickets; ${r.res.bookingStatus})`; save(); return { r }; }
  const v = await L.voidTickets({ ...L.idOf(b), surName: b.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
  const a = await retr(b);
  b.voided = v.status === 200 && v.res?.voided === true; b.voidCid = v.correlationId;
  b.voidNote = b.voided ? `(Void 200, ${open.length} tickets; Void reports ${[...new Set((v.res?.voidedTickets || []).map(x => x.ticketStatus))].join('/')}; Retrieve after ${a.status}${a.status !== 200 ? ' ' + errOf(a).slice(0, 50) : ''})` : `(Void ${v.status} ${errOf(v).slice(0, 80)})`;
  b.bookingStatus = a.status === 200 ? a.res.bookingStatus : `Retrieve ${a.status} ${errOf(a).slice(0, 50)}`;
  b.tickets = (b.tickets || []).map(x => ({ ...x, s: b.voided ? 'Voided (Void 200)' : x.s }));
  note(key, `cleanup void ${v.status} (${v.correlationId})`); save();
  console.log('VOID', key, b.pnr, v.status, b.voidNote);
  return { r, v, a };
}
async function cleanupAll() { for (const k of Object.keys(st.bookings)) await voidOne(k); const left = Object.values(st.bookings).filter(b => !b.voided); console.log(`cleanup: ${left.length} not voided`, left.map(b => b.pnr)); }

// =====================================================================================
// gate: ONE smoke booking + reissue on a new host (NDC_BASE). Stops after Eligibility if it returns the RXQC-28 409.
if (BATCH === 'gate') {
  const GK = process.env.GATE_KEY || 'G1', GID = GK === 'G1' ? 'GATE' : `GATE-${GK}`; // a new key per gate attempt keeps earlier records
  const flow = `${GK} 1ADT one-way (gate)`;
  const G = await bookAudited(GK, { pax: { ADT: 1 }, legs: [[MAIN.o, MAIN.d, 30]], cabin: ECO, purpose: `Gate check on ${L.ENV_TAG}: one booking + reissue (RXQC-28)` }, flow);
  if (!G) { rec(GID, 'BLOCKED', `booking failed on ${L.ENV_TAG}: ${JSON.stringify(st.meta.arrangeFail || {})}`, []); }
  else {
    L.setCase(GID);
    const el = await L.eligibility(L.idOf(G));
    step(flow, 'Eligibility', el, null, G.pax, { isChangeable: el.res?.isChangeable });
    if (el.status === 409 && /OperationNotSupported/.test(bodyText(el))) {
      rec(GID, 'BLOCKED', `${L.ENV_TAG}: Eligibility ${t(el)} (same as RXQC-28). Gate stopped; no Reshop sent, no further PNR.`, [el]);
    } else {
      const c = await reissue(GID, GK, [crit(MAIN.o, MAIN.d, 37)], ecoFam(G.orig?.fam), { flow, label: 'gate date change D+30 -> D+37', expectSegs: [`${MAIN.o}-${MAIN.d}`], skipEl: true });
      const ok = !c.fail && c.ex?.status === 200;
      rec(GID, ok ? 'PASS' : 'FAIL', `${L.ENV_TAG}: Eligibility ${t(el)} isChangeable=${el.res?.isChangeable}; ${summary(c)}${allX(c).length ? ' | audit: ' + allX(c).join('; ') : ''}`, [el, ...c.calls]);
    }
  }
  await cleanupAll();
}

if (BATCH === 'core') {
  // ---- A1: 1 ADT RUH-JED D+30 Economy Smart ----
  const A = await bookAudited('A1', { pax: { ADT: 1 }, legs: [['RUH', 'JED', 30]], purpose: 'Core retest: RXQC-2/4/6/7/8/19, repeated reissue (RXQC-5), price/flag audit, SeatAfterHold (RXQC-26/27)' }, 'A1 1ADT one-way');
  if (!A) throw new Error('A1 booking failed: ' + JSON.stringify(st.meta.arrangeFail));
  const id = L.idOf(A);
  // RXQC-2 cross-selector
  { L.setCase('RXQC-2'); const uae = await L.eligibility({ ...id, credentialsSelector: 'UAE' }), egy = await L.eligibility({ ...id, credentialsSelector: 'EGY' }), ksa = await L.eligibility(id);
    const rsU = await L.reshop({ ...id, credentialsSelector: 'UAE', searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) });
    const okF = (r) => r.status === 409 && /does not belong/i.test(bodyText(r)) && noData(r);
    const pass = okF(uae) && okF(egy) && ksa.status === 200 && ksa.res?.isChangeable === true && rsU.status >= 400 && noData(rsU);
    rec('RXQC-2', pass ? 'FIXED' : 'STILL FAILING', `Eligibility UAE: ${t(uae)}; EGY: ${t(egy)}; KSA: ${t(ksa)} isChangeable=${ksa.res?.isChangeable}; Reshop UAE: ${t(rsU)}${rsU.status === 200 ? ` (${rsU.res?.offers?.length} offers)` : ''}`, [uae, egy, ksa, rsU]); }
  // RXQC-4 Eligibility new expected results
  { L.setCase('RXQC-4'); const noG = await L.eligibility({ pnr: A.pnr, bookingToken: A.bookingToken }), noP = await L.eligibility({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken }), raw = await L.eligibility({ pnr: A.pnr, gdsPNR: A.gdsPNR, bookingToken: A.gdsPNR });
    const pass = noG.status === 200 && noG.res?.isChangeable === true && noP.status === 400 && /pnr.*required/i.test(bodyText(noP)) && raw.status === 400 && /invalid booking token/i.test(bodyText(raw));
    rec('RXQC-4', pass ? 'WORKS AS DESIGNED (dev expected results confirmed)' : 'DIFFERS FROM DEV EXPECTED', `without gdsPNR: ${t(noG)} isChangeable=${noG.res?.isChangeable} (dev: 200); without pnr: ${t(noP)} (dev: 400 "PNR is required"); raw order id as bookingToken: ${t(raw)} (dev: 400 "Invalid Booking Token")`, [noG, noP, raw]); }
  // RXQC-8 Reshop new expected results
  { L.setCase('RXQC-8'); const noG = await L.reshop({ pnr: A.pnr, bookingToken: A.bookingToken, searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) }), noP = await L.reshop({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken, searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) });
    const pass = noG.status === 200 && noG.res?.offers?.length > 0 && noP.status === 400 && noData(noP);
    rec('RXQC-8', pass ? 'WORKS AS DESIGNED (dev expected results confirmed)' : 'DIFFERS FROM DEV EXPECTED', `Reshop without gdsPNR: ${t(noG)} (${noG.res?.offers?.length ?? 0} offers; dev: 200 with offers); without pnr: ${t(noP)} (dev: 400)`, [noG, noP]); }
  // RXQC-7 Reshop vs V2 Search, same date, matched by flight + cabin + family + RBD (fare level); RXQC-6 taxes; RXQC-19 equal fare scan
  L.setCase('RXQC-7');
  const rs37 = await L.reshopFor(A, [crit('RUH', 'JED', 37)]);
  const sr37 = await L.search({ searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax), applyUpselling: false, isDebug: false });
  {
    const k = (res, o, withRbd) => `${flightKey(res, o)}|${cabinOf(o)}|${famOf(res, o)}${withRbd ? '|' + o.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.rbd : ''}`;
    const idx = (res, withRbd) => { const m = {}; for (const o of res?.offers || []) (m[k(res, o, withRbd)] ||= []).push(amt(o.priceDetails.totalAmount)); return m; };
    const S = idx(sr37.res, true), R = idx(rs37.res, true), Sf = idx(sr37.res, false), Rf = idx(rs37.res, false);
    const strict = Object.keys(R).filter(x => S[x]); const diffs = strict.filter(x => !R[x].every(v => S[x].some(w => eq2(v, w)))).map(x => `${x}: reshop ${R[x]} vs search ${S[x]}`);
    const ambiguousFam = Object.keys(Rf).filter(x => Rf[x].length > 1 || (Sf[x] || []).length > 1).length;
    const famOnlyDiff = Object.keys(Rf).filter(x => Sf[x] && Math.min(...Rf[x]) !== Math.min(...Sf[x])).length;
    st.meta.rxqc7 = { reshopAt: rs37.at, searchAt: sr37.at, reshopOffers: rs37.res?.offers?.length, searchOffers: sr37.res?.offers?.length, matched: strict.length, diffs, ambiguousFam, famOnlyDiff };
    rec('RXQC-7', rs37.status === 200 && sr37.status === 200 && strict.length ? (diffs.length ? 'STILL FAILING' : 'NOT REPRODUCED') : 'BLOCKED',
      `Reshop (${rs37.at}, ${rs37.res?.offers?.length} offers) vs V2 Search (${sr37.at}, ${sr37.res?.offers?.length} offers), RUH-JED ${day(37)}, 1 ADT, matched by flight+cabin+family+RBD: ${strict.length} keys, ${diffs.length} with a different total${diffs.length ? ': ' + diffs.slice(0, 4).join('; ') : ''}. Family-only keys with several fare levels: ${ambiguousFam}; family-only pairing would give a different cheapest total on ${famOnlyDiff} keys.`, [rs37, sr37]);
  }
  { // RXQC-6: per-code check on the first Smart Economy offer of the D+37 Reshop
    L.setCase('RXQC-6'); const o = ecoFam(A.orig.fam)(rs37.res); const oT = A.orig.taxes, nT = taxMap(o?.priceDetails?.taxesAndFees), mT = taxMap(o?.modifyPrice?.taxesAndFees);
    const codes = [...new Set([...Object.keys(oT), ...Object.keys(nT), ...Object.keys(mT)])];
    const negated = codes.every(c => eq2(mT[c] || 0, -(oT[c] || 0)));
    const perCodeDiff = codes.filter(c => !eq2(mT[c] || 0, r2((nT[c] || 0) - (oT[c] || 0))));
    const sumOk = eq2(r2(Object.values(mT).reduce((a, x) => a + x, 0)), amt(o?.modifyPrice?.taxDifference));
    st.meta.rxqc6 = { original: oT, newOffer: nT, modifyPrice: mT, taxDifference: amt(o?.modifyPrice?.taxDifference) };
    rec('RXQC-6', negated ? 'FIXED (negated original taxes)' : (!perCodeDiff.length && sumOk ? 'CHANGED: per-code difference (new - original), sums to taxDifference' : 'STILL FAILING'),
      `original ticket taxes ${JSON.stringify(oT)}; new offer taxes ${JSON.stringify(nT)}; modifyPrice.taxesAndFees ${JSON.stringify(mT)}; taxDifference ${amt(o?.modifyPrice?.taxDifference)}; negated-original: ${negated}; per-code (new-original) mismatches: ${perCodeDiff.map(c => `${c} modify ${mT[c] ?? 'absent'} vs ${r2((nT[c] || 0) - (oT[c] || 0))}`).join('; ') || 'none'}; sum = taxDifference: ${sumOk}`, [A.__ret, rs37].filter(Boolean)); }
  // RXQC-19 equal fare scan D+31..D+36 (first zero-difference Economy offer)
  let zero = null; const scanned = [];
  { L.setCase('RXQC-19'); for (const k of [31, 32, 33, 34, 35, 36]) { const r = await L.reshopFor(A, [crit('RUH', 'JED', k)]); const offs = pick(r.res, { cabin: ECO });
      const z = offs.find(o => eq2(tw(o), 0)); scanned.push({ k, status: r.status, offers: offs.length, zero: offs.filter(o => eq2(tw(o), 0)).length, neg: offs.filter(o => tw(o) < 0).length, call: r }); if (z) { zero = { k, r, o: z }; break; } } }
  // A1 exchange #1 (zero-difference if found, else Smart D+37), exchange #2 D+40, third Reshop D+45 (RXQC-5)
  const c1 = zero ? await reissue('RXQC-19', 'A1', [crit('RUH', 'JED', zero.k)], (res) => pick(res, { cabin: ECO }).find(o => eq2(tw(o), 0)), { flow: 'A1 1ADT one-way', label: 'exchange #1 zero difference', expectSegs: [`RUH-JED ${day(zero.k)}`] })
                  : await reissue('RXQC-5#1', 'A1', [crit('RUH', 'JED', 37)], ecoFam(A.orig.fam), { flow: 'A1 1ADT one-way', label: 'exchange #1', expectSegs: [`RUH-JED ${day(37)}`] });
  if (zero) { const m = money(c1.rp?.res?.selectedOffer); rec('RXQC-19', !c1.fail && eq2(m.payable, m.penalty) && eq2(money(c1.ex.res.selectedOffer).payable, m.payable) ? 'UNBLOCKED: PASS' : 'UNBLOCKED: FAIL', `zero-difference Economy offer found on ${day(zero.k)}: ${summary(c1)}; payable should equal penalty only. ${allX(c1).join('; ')}`, [...scanned.map(s => s.call), ...c1.calls]); }
  else rec('RXQC-19', 'STILL BLOCKED (test data)', `no zero-difference Economy offer on D+31..D+36: ${scanned.map(s => `${day(s.k)} ${s.status} ${s.offers} offers (${s.neg} negative)`).join('; ')}`, scanned.map(s => s.call));
  const c2 = await reissue('RXQC-5#2', 'A1', [crit('RUH', 'JED', 40)], ecoFam(A.orig.fam), { flow: 'A1 1ADT one-way', label: 'exchange #2', expectSegs: [`RUH-JED ${day(40)}`] });
  L.setCase('RXQC-5'); const el3 = await L.eligibility(L.idOf(A)), rs3 = await L.reshopFor(A, [crit('RUH', 'JED', 45)]);
  { const ok = (c) => !c.fail && eq2(money(c.rp.res.selectedOffer).payable, money(c.ex.res.selectedOffer).payable);
    rec('RXQC-5', ok(c1) && ok(c2) && el3.res?.isChangeable === true && rs3.status === 200 ? 'WORKS AS DESIGNED (repeated reissue charges the Reprice amount each time)' : 'DIFFERS FROM DEV EXPECTED',
      `exchange #1: ${summary(c1)}. exchange #2: ${summary(c2)}. After 2 exchanges: Eligibility ${t(el3)} isChangeable=${el3.res?.isChangeable}; Reshop D+45 ${t(rs3)} (${rs3.res?.offers?.length ?? 0} offers). Cross-step issues: ${[...allX(c1), ...allX(c2)].join('; ') || 'none'}`, [...c1.calls, ...c2.calls, el3, rs3]);
    st.meta.chains = { ...(st.meta.chains || {}), A1_1: { summary: summary(c1), x: allX(c1), taxes: c1.taxes }, A1_2: { summary: summary(c2), x: allX(c2), taxes: c2.taxes } }; }
  // RXQC-26/27: SeatAfterHold on the reissued order (no new PNR needed)
  { L.setCase('RXQC-26'); const sah = await L.call('POST', 'api/v2/SeatMap/SeatAfterHold', { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...L.idOf(A), surName: A.surName });
    rec('RXQC-26', sah.status === 200 ? 'CHANGED: SeatAfterHold now answers 200' : 'UNCHANGED (out of scope – seat service)', `SeatAfterHold on the reissued order ${A.pnr}: ${t(sah)}`, [sah]);
    rec('RXQC-27', sah.status === 200 ? 'CHANGED: SeatAfterHold now answers 200' : 'UNCHANGED (out of scope – seat service)', `SeatAfterHold (post-order seat) on ${A.pnr}: ${t(sah)} (same call as RXQC-26; it fails before any seat is chosen)`, [sah]); }

  // ---- F1: 1 ADT Business RUH-JED D+32 -> Economy downgrade (RXQC-14) ----
  const F = await bookAudited('F1', { pax: { ADT: 1 }, legs: [['RUH', 'JED', 32]], cabin: BUS, fam: undefined, purpose: 'RXQC-14 Business -> Economy downgrade' }, 'F1 1ADT Business downgrade');
  if (F) { const c = await reissue('RXQC-14', 'F1', [crit('RUH', 'JED', 44)], (res) => pick(res, { cabin: ECO }).sort((a, b) => tw(a) - tw(b))[0], { flow: 'F1 1ADT Business downgrade', label: 'downgrade', expectSegs: [`RUH-JED ${day(44)}`] });
    const ok = !c.fail && !c.x.rpEx.length;
    rec('RXQC-14', c.fail ? 'BLOCKED' : ok ? 'FIXED' : 'STILL FAILING', `Business -> Economy D+44: ${summary(c)}. Reprice->Exchange: ${c.x?.rpEx?.join('; ') || 'equal'}. Other cross-step issues: ${allX(c).filter(x => !x.startsWith('rpEx')).join('; ') || 'none'}`, c.calls);
    st.meta.chains.F1 = { summary: summary(c), x: allX(c), taxes: c.taxes }; }
  else rec('RXQC-14', 'BLOCKED', `Business booking failed: ${st.meta.arrangeFail?.F1}`, []);

  // ---- V1: never-reissued ticket voided (RXQC-3) ----
  const V = await bookAudited('V1', { pax: { ADT: 1 }, legs: [['RUH', 'JED', 34]], purpose: 'RXQC-3 void of a never-reissued ticket' }, 'V1 1ADT void only');
  if (V) { const r = await voidOne('V1'); rec('RXQC-3', /Refunded/.test(V.voidNote || '') || (r?.a && r.a.status !== 200) ? 'UNCHANGED (out of scope – booking service)' : 'CHANGED', `Void of never-reissued ${V.pnr}: ${t(r?.v)} ${V.voidNote}`, [r?.r, r?.v, r?.a]); }
  // Void of the reissued A1/F1 (RXQC-9/10) happens in cleanup below.
  for (const k of ['A1', 'F1']) { const r = await voidOne(k); if (k === 'A1' && r) { rec('RXQC-10', /Refunded/.test(bk(k).voidNote || '') || (r.a && r.a.status !== 200) ? 'UNCHANGED (out of scope – booking service)' : 'CHANGED', `Void of reissued ticket(s) on ${bk(k).pnr} after 2 exchanges: ${t(r.v)} ${bk(k).voidNote}`, [r.r, r.v, r.a]);
      rec('RXQC-9', r.a && r.a.status === 200 && tk(r.a).every(x => /Void/i.test(x.ticketStatus)) ? 'CHANGED: Retrieve shows voided tickets' : 'UNCHANGED (out of scope – booking service)', `Retrieve after voiding the reissued ${bk(k).pnr}: ${t(r.a)}${r.a?.status === 200 ? ' tickets ' + tk(r.a).map(x => x.ticketStatus).join(',') : ''}`, [r.a]); } }
  await cleanupAll();
}

// =====================================================================================
// core2: the core retest with ONE FRESH PNR PER CASE (Search -> FareConfirm -> Book), voided as soon as the case ends.
if (BATCH === 'core2') {
  const one = (k, d, purpose, extra = {}) => bookAudited(k, { pax: { ADT: 1 }, legs: [['RUH', 'JED', d]], purpose, ...extra }, `${k} 1ADT one-way`);
  const noBook = (id, k) => rec(id, 'BLOCKED', `fresh booking ${k} failed: ${st.meta.arrangeFail?.[k]}`, []);
  // RXQC-2 cross-selector
  { const A = await one('K2', 30, 'RXQC-2 cross-selector Eligibility/Reshop'); if (!A) noBook('RXQC-2', 'K2'); else { const id = L.idOf(A); L.setCase('RXQC-2');
      const uae = await L.eligibility({ ...id, credentialsSelector: 'UAE' }), egy = await L.eligibility({ ...id, credentialsSelector: 'EGY' }), ksa = await L.eligibility(id);
      const rsU = await L.reshop({ ...id, credentialsSelector: 'UAE', searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) });
      const okF = (r) => r.status === 409 && /does not belong/i.test(bodyText(r)) && noData(r);
      rec('RXQC-2', okF(uae) && okF(egy) && ksa.status === 200 && ksa.res?.isChangeable === true && rsU.status >= 400 && noData(rsU) ? 'FIXED' : 'STILL FAILING', `${A.pnr}: Eligibility UAE: ${t(uae)}; EGY: ${t(egy)}; KSA: ${t(ksa)} isChangeable=${ksa.res?.isChangeable}; Reshop UAE: ${t(rsU)}${rsU.status === 200 ? ` (${rsU.res?.offers?.length} offers)` : ''}`, [uae, egy, ksa, rsU]);
      await voidOne('K2'); } }
  // RXQC-4 Eligibility expected results
  { const A = await one('K4', 30, 'RXQC-4 Eligibility missing-field / raw-token checks'); if (!A) noBook('RXQC-4', 'K4'); else { L.setCase('RXQC-4');
      const noG = await L.eligibility({ pnr: A.pnr, bookingToken: A.bookingToken }), noP = await L.eligibility({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken }), raw = await L.eligibility({ pnr: A.pnr, gdsPNR: A.gdsPNR, bookingToken: A.gdsPNR });
      const pass = noG.status === 200 && noG.res?.isChangeable === true && noP.status === 400 && /pnr.*required/i.test(bodyText(noP)) && raw.status === 400 && /invalid booking token/i.test(bodyText(raw));
      rec('RXQC-4', pass ? 'WORKS AS DESIGNED (dev expected results confirmed)' : 'DIFFERS FROM DEV EXPECTED', `${A.pnr}: without gdsPNR: ${t(noG)} isChangeable=${noG.res?.isChangeable} (dev: 200); without pnr: ${t(noP)} (dev: 400 "PNR is required"); raw order id as bookingToken: ${t(raw)} (dev: 400 "Invalid Booking Token")`, [noG, noP, raw]);
      await voidOne('K4'); } }
  // RXQC-8 Reshop expected results
  { const A = await one('K8', 30, 'RXQC-8 Reshop missing-field checks'); if (!A) noBook('RXQC-8', 'K8'); else { L.setCase('RXQC-8');
      const noG = await L.reshop({ pnr: A.pnr, bookingToken: A.bookingToken, searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) }), noP = await L.reshop({ gdsPNR: A.gdsPNR, bookingToken: A.bookingToken, searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax) });
      rec('RXQC-8', noG.status === 200 && noG.res?.offers?.length > 0 && noP.status === 400 && noData(noP) ? 'WORKS AS DESIGNED (dev expected results confirmed)' : 'DIFFERS FROM DEV EXPECTED', `${A.pnr}: Reshop without gdsPNR: ${t(noG)} (${noG.res?.offers?.length ?? 0} offers; dev: 200 with offers); without pnr: ${t(noP)} (dev: 400)`, [noG, noP]);
      await voidOne('K8'); } }
  // RXQC-7 Reshop vs V2 Search (same date, flight + cabin + family + RBD)
  { const A = await one('K7', 30, 'RXQC-7 Reshop vs Search price'); if (!A) noBook('RXQC-7', 'K7'); else { L.setCase('RXQC-7');
      const rs37 = await L.reshopFor(A, [crit('RUH', 'JED', 37)]);
      const sr37 = await L.search({ searchCriteria: [crit('RUH', 'JED', 37)], passengers: L.paxArray(A.pax), applyUpselling: false, isDebug: false });
      const k = (res, o, withRbd) => `${flightKey(res, o)}|${cabinOf(o)}|${famOf(res, o)}${withRbd ? '|' + o.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.rbd : ''}`;
      const idx = (res, withRbd) => { const m = {}; for (const o of res?.offers || []) (m[k(res, o, withRbd)] ||= []).push(amt(o.priceDetails.totalAmount)); return m; };
      const S = idx(sr37.res, true), R = idx(rs37.res, true), Sf = idx(sr37.res, false), Rf = idx(rs37.res, false);
      const strict = Object.keys(R).filter(x => S[x]); const diffs = strict.filter(x => !R[x].every(v => S[x].some(w => eq2(v, w)))).map(x => `${x}: reshop ${R[x]} vs search ${S[x]}`);
      const ambiguousFam = Object.keys(Rf).filter(x => Rf[x].length > 1 || (Sf[x] || []).length > 1).length;
      const famOnlyDiff = Object.keys(Rf).filter(x => Sf[x] && Math.min(...Rf[x]) !== Math.min(...Sf[x])).length;
      st.meta.rxqc7 = { reshopAt: rs37.at, searchAt: sr37.at, reshopOffers: rs37.res?.offers?.length, searchOffers: sr37.res?.offers?.length, matched: strict.length, diffs, ambiguousFam, famOnlyDiff };
      rec('RXQC-7', rs37.status === 200 && sr37.status === 200 && strict.length ? (diffs.length ? 'STILL FAILING' : 'NOT REPRODUCED') : 'BLOCKED',
        `${A.pnr}: Reshop (${rs37.at}, ${rs37.res?.offers?.length} offers) vs V2 Search (${sr37.at}, ${sr37.res?.offers?.length} offers), RUH-JED ${day(37)}, 1 ADT, matched by flight+cabin+family+RBD: ${strict.length} keys, ${diffs.length} with a different total${diffs.length ? ': ' + diffs.slice(0, 6).join('; ') : ''}. Family-only keys with several fare levels: ${ambiguousFam}; family-only pairing would give a different cheapest total on ${famOnlyDiff} keys.`, [rs37, sr37]);
      await voidOne('K7'); } }
  // RXQC-6 per-code taxes
  { const A = await one('K6', 30, 'RXQC-6 modifyPrice per-code taxes'); if (!A) noBook('RXQC-6', 'K6'); else { L.setCase('RXQC-6');
      const rs = await L.reshopFor(A, [crit('RUH', 'JED', 37)]); const o = ecoFam(A.orig.fam)(rs.res); const oT = A.orig.taxes, nT = taxMap(o?.priceDetails?.taxesAndFees), mT = taxMap(o?.modifyPrice?.taxesAndFees);
      const codes = [...new Set([...Object.keys(oT), ...Object.keys(nT), ...Object.keys(mT)])];
      const negated = codes.every(c => eq2(mT[c] || 0, -(oT[c] || 0)));
      const perCodeDiff = codes.filter(c => !eq2(mT[c] || 0, r2((nT[c] || 0) - (oT[c] || 0))));
      const sumOk = eq2(r2(Object.values(mT).reduce((a, x) => a + x, 0)), amt(o?.modifyPrice?.taxDifference));
      st.meta.rxqc6 = { original: oT, newOffer: nT, modifyPrice: mT, taxDifference: amt(o?.modifyPrice?.taxDifference) };
      rec('RXQC-6', negated ? 'FIXED (negated original taxes)' : (!perCodeDiff.length && sumOk ? 'CHANGED: per-code difference (new - original), sums to taxDifference' : 'STILL FAILING'),
        `${A.pnr}: original ticket taxes ${JSON.stringify(oT)}; new offer taxes ${JSON.stringify(nT)}; modifyPrice.taxesAndFees ${JSON.stringify(mT)}; taxDifference ${amt(o?.modifyPrice?.taxDifference)}; negated-original: ${negated}; per-code (new-original) mismatches: ${perCodeDiff.map(c => `${c} modify ${mT[c] ?? 'absent'} vs ${r2((nT[c] || 0) - (oT[c] || 0))}`).join('; ') || 'none'}; sum = taxDifference: ${sumOk}`, [rs]);
      await voidOne('K6'); } }
  // RXQC-19 zero-difference exchange
  { const A = await one('K19', 30, 'RXQC-19 zero-difference exchange'); if (!A) noBook('RXQC-19', 'K19'); else { L.setCase('RXQC-19');
      let zero = null; const scanned = [];
      for (const k of [31, 32, 33, 34, 35, 36]) { const r = await L.reshopFor(A, [crit('RUH', 'JED', k)]); const offs = pick(r.res, { cabin: ECO });
        const z = offs.find(o => eq2(tw(o), 0)); scanned.push({ k, status: r.status, offers: offs.length, neg: offs.filter(o => tw(o) < 0).length, call: r }); if (z) { zero = { k }; break; } }
      if (zero) { const c = await reissue('RXQC-19', 'K19', [crit('RUH', 'JED', zero.k)], (res) => pick(res, { cabin: ECO }).find(o => eq2(tw(o), 0)), { flow: 'K19 1ADT one-way', label: 'zero-difference exchange', expectSegs: [`RUH-JED ${day(zero.k)}`] });
        const m = money(c.rp?.res?.selectedOffer); rec('RXQC-19', !c.fail && eq2(m.payable, m.penalty) && eq2(money(c.ex.res.selectedOffer).payable, m.payable) ? 'UNBLOCKED: PASS' : 'UNBLOCKED: FAIL', `${A.pnr}: zero-difference Economy offer on ${day(zero.k)}: ${summary(c)}; payable should equal the penalty only. ${allX(c).join('; ')}`, [...scanned.map(s => s.call), ...c.calls]); }
      else rec('RXQC-19', 'STILL BLOCKED (test data)', `${A.pnr}: no zero-difference Economy offer on D+31..D+36: ${scanned.map(s => `${day(s.k)} ${s.status} ${s.offers} offers (${s.neg} negative)`).join('; ')}`, scanned.map(s => s.call));
      await voidOne('K19'); } }
  // RXQC-5 repeated reissue on one PNR (the case itself is a chain on the same booking)
  { const A = await one('K5', 30, 'RXQC-5 repeated reissue (2 exchanges + 3rd Reshop)'); if (!A) noBook('RXQC-5', 'K5'); else {
      const c1 = await reissue('RXQC-5#1', 'K5', [crit('RUH', 'JED', 37)], ecoFam(A.orig.fam), { flow: 'K5 1ADT one-way', label: 'exchange #1', expectSegs: [`RUH-JED ${day(37)}`] });
      const c2 = c1.fail ? { fail: 'exchange #1 failed', calls: [] } : await reissue('RXQC-5#2', 'K5', [crit('RUH', 'JED', 40)], ecoFam(A.orig.fam), { flow: 'K5 1ADT one-way', label: 'exchange #2', expectSegs: [`RUH-JED ${day(40)}`] });
      L.setCase('RXQC-5'); const el3 = await L.eligibility(L.idOf(A)), rs3 = await L.reshopFor(A, [crit('RUH', 'JED', 45)]);
      const ok = (c) => !c.fail && eq2(money(c.rp.res.selectedOffer).payable, money(c.ex.res.selectedOffer).payable);
      rec('RXQC-5', ok(c1) && ok(c2) && el3.res?.isChangeable === true && rs3.status === 200 ? 'WORKS AS DESIGNED (repeated reissue charges the Reprice amount each time)' : 'DIFFERS FROM DEV EXPECTED',
        `${A.pnr}: exchange #1: ${summary(c1)}. exchange #2: ${c2.rp ? summary(c2) : c2.fail}. After 2 exchanges: Eligibility ${t(el3)} isChangeable=${el3.res?.isChangeable}; Reshop D+45 ${t(rs3)} (${rs3.res?.offers?.length ?? 0} offers). Cross-step issues: ${[...allX(c1), ...allX(c2)].join('; ') || 'none'}`, [...c1.calls, ...c2.calls, el3, rs3]);
      st.meta.chains = { ...(st.meta.chains || {}), K5_1: { summary: summary(c1), x: allX(c1), taxes: c1.taxes }, ...(c2.rp ? { K5_2: { summary: summary(c2), x: allX(c2), taxes: c2.taxes } } : {}) };
      await voidOne('K5'); } }
  // RXQC-26 / RXQC-27 SeatAfterHold, each on its own fresh order
  for (const [id, k, what] of [['RXQC-26', 'K26', 'SeatAfterHold on a fresh ticketed order'], ['RXQC-27', 'K27', 'SeatAfterHold (post-order seat) on a fresh ticketed order']]) {
    const A = await one(k, 30, `${id} ${what}`); if (!A) { noBook(id, k); continue; }
    L.setCase(id); const sah = await L.call('POST', 'api/v2/SeatMap/SeatAfterHold', { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...L.idOf(A), surName: A.surName });
    rec(id, sah.status === 200 ? 'CHANGED: SeatAfterHold now answers 200' : 'UNCHANGED (out of scope – seat service)', `${A.pnr}: ${what}: ${t(sah)}`, [sah]);
    await voidOne(k);
  }
  // RXQC-14 Business -> Economy downgrade
  { const F = await bookAudited('F14', { pax: { ADT: 1 }, legs: [['RUH', 'JED', 32]], cabin: BUS, fam: undefined, purpose: 'RXQC-14 Business -> Economy downgrade' }, 'F14 1ADT Business downgrade');
    if (!F) noBook('RXQC-14', 'F14'); else {
      const c = await reissue('RXQC-14', 'F14', [crit('RUH', 'JED', 44)], (res) => pick(res, { cabin: ECO }).sort((a, b) => tw(a) - tw(b))[0], { flow: 'F14 1ADT Business downgrade', label: 'downgrade', expectSegs: [`RUH-JED ${day(44)}`] });
      rec('RXQC-14', c.fail ? 'BLOCKED' : !c.x.rpEx.length ? 'FIXED' : 'STILL FAILING', `${F.pnr}: Business -> Economy D+44: ${summary(c)}. Reprice->Exchange: ${c.x?.rpEx?.join('; ') || 'equal'}. Other cross-step issues: ${allX(c).filter(x => !x.startsWith('rpEx')).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), F14: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne('F14'); } }
  // RXQC-3 void of a never-reissued ticket
  { const V = await one('V3', 34, 'RXQC-3 void of a never-reissued ticket'); if (!V) noBook('RXQC-3', 'V3'); else { const r = await voidOne('V3');
      const refunded = /Refunded/.test(V.voidNote || ''), retrOk = r?.a?.status === 200;
      rec('RXQC-3', !refunded && retrOk ? 'FIXED' : !refunded ? 'PARTLY FIXED (Void reports "Voided"; Retrieve after Void still fails)' : 'UNCHANGED (out of scope – booking service)', `${V.pnr}: Void of a never-reissued ticket: ${t(r?.v)} ${V.voidNote}`, [r?.r, r?.v, r?.a]); } }
  // RXQC-10 / RXQC-9: void of a reissued ticket, then Retrieve; each on its own fresh PNR with one exchange
  for (const [id, k] of [['RXQC-10', 'K10'], ['RXQC-9', 'K9']]) {
    const A = await one(k, 30, `${id} void after one reissue`); if (!A) { noBook(id, k); continue; }
    const c = await reissue(`${id}-arrange`, k, [crit('RUH', 'JED', 37)], ecoFam(A.orig.fam), { flow: `${k} 1ADT one-way`, label: 'exchange before void', expectSegs: [`RUH-JED ${day(37)}`] });
    if (c.fail) { rec(id, 'BLOCKED', `${A.pnr}: the exchange before the void failed: ${c.fail}`, c.calls); await voidOne(k); continue; }
    const r = await voidOne(k); const refunded = /Refunded/.test(bk(k).voidNote || '');
    if (id === 'RXQC-10') rec(id, !refunded && r?.a?.status === 200 ? 'FIXED' : !refunded ? 'PARTLY FIXED (Void reports "Voided"; Retrieve after Void still fails)' : 'UNCHANGED (out of scope – booking service)', `${A.pnr}: Void of the reissued ticket after 1 exchange (${summary(c)}): ${t(r?.v)} ${bk(k).voidNote}`, [...c.calls, r?.r, r?.v, r?.a]);
    else rec(id, r?.a?.status === 200 && tk(r.a).every(x => /Void/i.test(x.ticketStatus)) ? 'FIXED (Retrieve shows voided tickets)' : 'UNCHANGED (out of scope – booking service)', `${A.pnr}: Retrieve after voiding the reissued ticket: ${t(r?.a)}${r?.a?.status === 200 ? ' tickets ' + tk(r.a).map(x => x.ticketStatus).join(',') : ''}`, [...c.calls, r?.v, r?.a]);
  }
  await cleanupAll();
}

if (BATCH === 'rtmc') { // every case books its own fresh PNR and voids it as soon as the case ends
  const RTL = [['RUH', 'CAI', 30], ['CAI', 'RUH', 37]];
  const bookRT = (k, purpose) => bookAudited(k, { pax: { ADT: 1 }, legs: RTL, routeType: 'round trip', purpose }, `${k} 1ADT round trip`);
  const rtFail = (id, k) => rec(id, 'BLOCKED', `round-trip booking failed: ${st.meta.arrangeFail?.[k]}`, []);
  const g = (c) => c.fail ? (/more than one journey/i.test(c.fail) ? 'NOT DEPLOYED (still 409 "more than one journey")' : 'STILL FAILING') : (c.x.rpEx.length || c.x.itin.length ? 'PARTLY FIXED' : 'FIXED');
  // RXQC-23: outbound moved after inbound
  { const RT = await bookRT('RT23', 'RXQC-23 date-order rule'); if (!RT) rtFail('RXQC-23', 'RT23'); else {
      L.setCase('RXQC-23'); const ooo = await L.reshopFor(RT, [crit('RUH', 'CAI', 45), crit('CAI', 'RUH', 37)]);
      rec('RXQC-23', ooo.status === 409 && /date order/i.test(bodyText(ooo)) ? 'FIXED' : ooo.status === 409 && /more than one journey/i.test(bodyText(ooo)) ? 'NOT DEPLOYED (old 409 "more than one journey")' : 'STILL FAILING', `${RT.pnr}: outbound D+45 after inbound D+37: ${t(ooo)}${ooo.status === 200 ? ` (${ooo.res?.offers?.length} offers)` : ''}`, [ooo]);
      await voidOne('RT23'); } }
  // RXQC-11: outbound only (both legs sent, dev guidance); also only the changed leg
  { const RT = await bookRT('RT11', 'RXQC-11 outbound-only reissue'); if (!RT) rtFail('RXQC-11', 'RT11'); else {
      L.setCase('RXQC-11'); const onlyOut = await L.reshopFor(RT, [crit('RUH', 'CAI', 33)]);
      const c = await reissue('RXQC-11', 'RT11', [crit('RUH', 'CAI', 33), crit('CAI', 'RUH', 37)], ecoFam(RT.orig.fam), { flow: 'RT11 1ADT round trip', label: 'outbound only (both legs sent)', expectSegs: [`RUH-CAI ${day(33)}`], keepSegs: [`CAI-RUH ${day(37)}`] });
      rec('RXQC-11', g(c), `${RT.pnr}: outbound-only D+30->D+33, both legs sent: ${summary(c)}. Only the changed leg sent: ${t(onlyOut)}${onlyOut.status === 200 ? ' ' + onlyOut.res?.offers?.length + ' offers' : ''}. Cross-step: ${allX(c).join('; ') || 'none'}`, [onlyOut, ...c.calls]);
      st.meta.chains = { ...(st.meta.chains || {}), RT_out: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne('RT11'); } }
  // RXQC-12: inbound only, on its own booking
  { const RT = await bookRT('RT12', 'RXQC-12 inbound-only reissue'); if (!RT) rtFail('RXQC-12', 'RT12'); else {
      const c = await reissue('RXQC-12', 'RT12', [crit('RUH', 'CAI', 30), crit('CAI', 'RUH', 40)], ecoFam(RT.orig.fam), { flow: 'RT12 1ADT round trip', label: 'inbound only (both legs sent)', expectSegs: [`CAI-RUH ${day(40)}`], keepSegs: [`RUH-CAI ${day(30)}`] });
      rec('RXQC-12', g(c), `${RT.pnr}: inbound-only D+37->D+40, both legs sent: ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), RT_in: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne('RT12'); } }
  // RT-BOTH: both legs changed
  { const RT = await bookRT('RTB', 'Round trip both legs reissue'); if (!RT) rtFail('RT-BOTH', 'RTB'); else {
      const c = await reissue('RT-BOTH', 'RTB', [crit('RUH', 'CAI', 35), crit('CAI', 'RUH', 42)], ecoFam(RT.orig.fam), { flow: 'RTB 1ADT round trip', label: 'both legs', expectSegs: [`RUH-CAI ${day(35)}`, `CAI-RUH ${day(42)}`] });
      rec('RT-BOTH', c.fail ? 'FAIL' : (allX(c).length ? 'PASS with issues' : 'PASS'), `${RT.pnr}: both legs D+35/D+42: ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), RT_both: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne('RTB'); } }
  // Multi-city: 3 legs (fallback 2 legs), one fresh booking per case
  const ML3 = [['RUH', 'JED', 30], ['JED', 'CAI', 33], ['CAI', 'RUH', 38]], ML2 = ML3.slice(0, 2);
  async function bookMC(k, purpose) {
    let legs = ML3; let b = await bookAudited(k, { pax: { ADT: 1 }, legs, routeType: 'multi-city (3 legs)', purpose }, `${k} 1ADT multi-city 3 legs`);
    if (!b) { st.meta[`mc3Fail_${k}`] = st.meta.arrangeFail?.[k]; legs = ML2; b = await bookAudited(k + 'b', { pax: { ADT: 1 }, legs, routeType: 'multi-city (2 legs)', purpose: purpose + ' (3-leg booking failed)' }, `${k}b 1ADT multi-city 2 legs`); }
    return b ? { b, legs, fl: `${b.key} 1ADT multi-city ${legs.length} legs` } : null;
  }
  { const m = await bookMC('MC15', 'RXQC-15 multi-city leg 2 only'); if (!m) rec('RXQC-15', 'BLOCKED', `multi-city booking failed: ${JSON.stringify(st.meta.arrangeFail)}`, []); else {
      const c = await reissue('RXQC-15', m.b.key, [crit('JED', 'CAI', 36)], ecoFam(m.b.orig.fam), { flow: m.fl, label: 'leg 2 only', expectSegs: [`JED-CAI ${day(36)}`], keepSegs: [`RUH-JED ${day(30)}`, ...(m.legs[2] ? [`CAI-RUH ${day(38)}`] : [])] });
      rec('RXQC-15', g(c), `${m.b.pnr}: ${m.legs.length}-leg multi-city, leg 2 only (only the changed leg sent): ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), MC_leg2: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne(m.b.key); } }
  { const m = await bookMC('MC16', 'RXQC-16 multi-city leg 1 only'); if (!m) rec('RXQC-16', 'BLOCKED', `multi-city booking failed: ${JSON.stringify(st.meta.arrangeFail)}`, []); else {
      const c = await reissue('RXQC-16', m.b.key, [crit('RUH', 'JED', 32)], ecoFam(m.b.orig.fam), { flow: m.fl, label: 'leg 1 only', expectSegs: [`RUH-JED ${day(32)}`], keepSegs: [`JED-CAI ${day(33)}`, ...(m.legs[2] ? [`CAI-RUH ${day(38)}`] : [])] });
      rec('RXQC-16', g(c), `${m.b.pnr}: ${m.legs.length}-leg multi-city, leg 1 only: ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), MC_leg1: { summary: summary(c), x: allX(c), taxes: c.taxes } }; await voidOne(m.b.key); } }
  { const m = await bookMC('MCB', 'Multi-city two legs in one Reshop'); if (!m) rec('MC-BOTH', 'BLOCKED', `multi-city booking failed: ${JSON.stringify(st.meta.arrangeFail)}`, []); else {
      L.setCase('MC-BOTH'); const both = await L.reshopFor(m.b, [crit('RUH', 'JED', 33), crit('JED', 'CAI', 37)]);
      rec('MC-BOTH', both.status === 200 ? 'ACCEPTED' : 'REJECTED', `${m.b.pnr}: multi-city two legs in one Reshop: ${t(both)}${both.status === 200 ? ` (${both.res?.offers?.length} offers)` : ''} (dev: supplier error 793 "only round trips are allowed for change")`, [both]);
      await voidOne(m.b.key); } }
  await cleanupAll();
}

// =====================================================================================
if (BATCH === 'pax') { // every case books its own fresh PNR and voids it as soon as the case ends
  async function bookConn(k, purpose) {
    let dest = 'DXB'; let b = await bookAudited(k, { pax: { ADT: 2, CHD: 1, INF: 1 }, legs: [['JED', 'DXB', 30]], stops: 1, routeType: 'one-way 1-stop', purpose }, `${k} 2ADT+CHD+INF 1-stop`);
    if (!b) { dest = 'CAI'; st.meta[`dxbFail_${k}`] = st.meta.arrangeFail?.[k]; b = await bookAudited(k + 'c', { pax: { ADT: 2, CHD: 1, INF: 1 }, legs: [['JED', 'CAI', 30]], stops: 1, routeType: 'one-way 1-stop', purpose: purpose + ' (JED-DXB failed)' }, `${k}c 2ADT+CHD+INF 1-stop`); }
    return b ? { b, dest, fl: `${b.key} 2ADT+CHD+INF 1-stop` } : null;
  }
  { const m = await bookConn('CF', 'Mixed pax connecting: full-itinerary date change'); if (!m) rec('CONN-FULL', 'BLOCKED', `connecting booking failed: ${JSON.stringify(st.meta.arrangeFail)}`, []); else {
      const c = await reissue('CONN-FULL', m.b.key, [crit('JED', m.dest, 35)], (res) => pick(res, { cabin: ECO, stops: 1, fam: m.b.orig.fam })[0] || pick(res, { cabin: ECO, stops: 1 })[0], { flow: m.fl, label: 'full itinerary 1-stop date change', expectSegs: [`JED-RUH ${day(35)}`] });
      rec('CONN-FULL', c.fail ? 'FAIL' : allX(c).length ? 'PASS with issues' : 'PASS', `${m.b.pnr}: JED-RUH-${m.dest} 2ADT+CHD+INF D+30 -> D+35 (both segments): ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), C_full: { summary: summary(c), x: allX(c), taxes: c.taxes, tickets: c.tickets } }; await voidOne(m.b.key); } }
  { const m = await bookConn('C13', 'RXQC-13 single-segment route change on a connecting booking'); if (!m) rec('RXQC-13', 'BLOCKED', `connecting booking failed: ${JSON.stringify(st.meta.arrangeFail)}`, []); else {
      const c = await reissue('RXQC-13', m.b.key, [crit('RUH', m.dest, 38)], (res) => pick(res, { cabin: ECO, stops: 0 })[0], { flow: m.fl, label: 'single segment RUH-' + m.dest + ' only (route change)', expectSegs: [`RUH-${m.dest} ${day(38)}`] });
      rec('RXQC-13', c.fail ? 'DIFFERS FROM DEV EXPECTED' : (c.x.rpEx.length ? 'DIFFERS (Exchange != Reprice)' : 'WORKS AS DESIGNED (dev expected results confirmed)'), `${m.b.pnr}: Reshop of only the 2nd segment RUH-${m.dest} D+38 on the connecting booking (mixed pax): ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
      st.meta.chains = { ...(st.meta.chains || {}), C_seg: { summary: summary(c), x: allX(c), taxes: c.taxes, tickets: c.tickets } }; await voidOne(m.b.key); } }
  const P4 = await bookAudited('P4', { pax: { ADT: 4 }, legs: [['RUH', 'JED', 31]], purpose: '4 ADT per-pax pricing on reissue' }, 'P4 4ADT one-way');
  if (P4) { const c = await reissue('PAX-4ADT', 'P4', [crit('RUH', 'JED', 39)], ecoFam(P4.orig.fam), { flow: 'P4 4ADT one-way', label: '4 ADT date change', expectSegs: [`RUH-JED ${day(39)}`] });
    rec('PAX-4ADT', c.fail ? 'FAIL' : allX(c).length || c.tickets.after !== 4 ? 'PASS with issues' : 'PASS', `${P4.pnr}: 4 ADT D+31 -> D+39: ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
    st.meta.chains = { ...(st.meta.chains || {}), P4: { summary: summary(c), x: allX(c), taxes: c.taxes, tickets: c.tickets } }; await voidOne('P4'); }
  else rec('PAX-4ADT', 'BLOCKED', `4 ADT booking failed: ${st.meta.arrangeFail?.P4}`, []);
  const P9 = await bookAudited('P9', { pax: { ADT: 5, CHD: 2, INF: 2 }, legs: [['RUH', 'JED', 33]], purpose: '5ADT+2CHD+2INF per-pax pricing, infant tickets on reissue' }, 'P9 5ADT+2CHD+2INF one-way');
  if (P9) { const c = await reissue('PAX-9MIX', 'P9', [crit('RUH', 'JED', 41)], ecoFam(P9.orig.fam), { flow: 'P9 5ADT+2CHD+2INF one-way', label: '9-pax mixed date change', expectSegs: [`RUH-JED ${day(41)}`] });
    rec('PAX-9MIX', c.fail ? 'FAIL' : allX(c).length || c.tickets.after !== c.tickets.before ? 'PASS with issues' : 'PASS', `${P9.pnr}: 5ADT+2CHD+2INF D+33 -> D+41: ${summary(c)}. Cross-step: ${allX(c).join('; ') || 'none'}`, c.calls);
    st.meta.chains = { ...(st.meta.chains || {}), P9: { summary: summary(c), x: allX(c), taxes: c.taxes, tickets: c.tickets } }; await voidOne('P9'); }
  else rec('PAX-9MIX', 'BLOCKED', `9-pax booking failed: ${st.meta.arrangeFail?.P9}`, []);
  await cleanupAll();
}

// =====================================================================================
if (BATCH === 'probe') { // search-only probes: no PNR is created
  L.setCase('PAX-MAX'); const s10 = await L.search({ searchCriteria: [crit('RUH', 'JED', 33)], passengers: L.paxArray({ ADT: 6, CHD: 2, INF: 2 }), applyUpselling: false, isDebug: false });
  const s9 = await L.search({ searchCriteria: [crit('RUH', 'JED', 33)], passengers: L.paxArray({ ADT: 7, CHD: 2 }), applyUpselling: false, isDebug: false });
  const sInf = await L.search({ searchCriteria: [crit('RUH', 'JED', 33)], passengers: L.paxArray({ ADT: 1, INF: 2 }), applyUpselling: false, isDebug: false });
  rec('PAX-MAX', 'OBSERVED', `Search 6ADT+2CHD+2INF (10 pax, 8 seats): ${t(s10)}${s10.status === 200 ? ' ' + s10.res?.offers?.length + ' offers' : ''}; 7ADT+2CHD (9 seats): ${t(s9)}${s9.status === 200 ? ' ' + s9.res?.offers?.length + ' offers' : ''}; 1ADT+2INF (more infants than adults): ${t(sInf)}${sInf.status === 200 ? ' ' + sInf.res?.offers?.length + ' offers' : ''}`, [s10, s9, sInf]);
  L.setCase('STOPS-2'); const found = []; const cs = [];
  for (const [o, d] of [['JED', 'DXB'], ['DXB', 'CAI'], ['CAI', 'DXB'], ['DMM', 'CAI'], ['JED', 'LHR'], ['DXB', 'LHR']]) { const r = await L.search({ searchCriteria: [crit(o, d, 30)], passengers: L.paxArray({ ADT: 1 }), applyUpselling: false, isDebug: false }); cs.push(r);
    const st_ = {}; for (const off of r.res?.offers || []) for (const j of journeysOf(r.res, off)) st_[j.numberOfStops] = (st_[j.numberOfStops] || 0) + 1; found.push(`${o}-${d}: ${t(r)} stops ${JSON.stringify(st_)}`); }
  rec('STOPS-2', found.some(f => /"2":/.test(f)) ? 'AVAILABLE' : 'NO 2-STOP OFFERS', found.join('; '), cs);
}
// =====================================================================================
if (BATCH === 'shop') { // Search + FareConfirm price/flag audit for the passenger / itinerary matrix: no PNR is created
  const M = [
    ['SHOP-4ADT', '4ADT one-way RUH-JED', { ADT: 4 }, [['RUH', 'JED', 31]], {}],
    ['SHOP-9MIX', '5ADT+2CHD+2INF one-way RUH-JED', { ADT: 5, CHD: 2, INF: 2 }, [['RUH', 'JED', 33]], {}],
    ['SHOP-CONN', '2ADT+CHD+INF 1-stop JED-RUH-DXB', { ADT: 2, CHD: 1, INF: 1 }, [['JED', 'DXB', 30]], { stops: 1 }],
    ['SHOP-CONN2', '1ADT 1-stop RUH-JED-CAI (via JED requested)', { ADT: 1 }, [['RUH', 'CAI', 30]], { stops: 1 }],
    ['SHOP-RT', '2ADT+CHD+INF round trip RUH-CAI', { ADT: 2, CHD: 1, INF: 1 }, [['RUH', 'CAI', 30], ['CAI', 'RUH', 37]], {}],
    ['SHOP-MC3', '1ADT multi-city RUH-JED / JED-CAI / CAI-RUH', { ADT: 1 }, [['RUH', 'JED', 30], ['JED', 'CAI', 33], ['CAI', 'RUH', 38]], {}],
    ['SHOP-BUS', '2ADT+INF Business RUH-JED', { ADT: 2, INF: 1 }, [['RUH', 'JED', 32]], { cabin: BUS }],
  ];
  for (const [id, label, pax, legs, o] of M) {
    L.setCase(id); const flow = `${id} ${label}`;
    const s = await L.search({ searchCriteria: legs.map(([a, b, k]) => crit(a, b, k)), passengers: L.paxArray(pax), applyUpselling: false, isDebug: false });
    const offs = s.status === 200 ? pick(s.res, { cabin: o.cabin || ECO, stops: o.stops }) : [];
    // all-offer sweep: integrity + math on every offer of the Search answer
    const sweep = (s.res?.offers || []).map(x => [x, priceIssues(x, pax), flagsOf(s.res, x)?.issues || []]).filter(([, a, b]) => a.length || b.filter(i => !/rbd empty/.test(i)).length);
    const offer = offs[0]; const fc = offer ? await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }) : null;
    const s1 = step(flow, 'Search (chosen offer)', s, offer, pax), s2 = fc ? step(flow, 'FareConfirm', fc, fc.res?.selectedOffer, pax) : null;
    const x1 = cross(flow, 'Search -> FareConfirm price', fc ? cmpMoney(offer, fc.res?.selectedOffer, ['total', 'base', 'tax']) : ['FareConfirm not sent']);
    const x2 = cross(flow, 'Search -> FareConfirm flags', s2 ? diffSig(s1.flags, s2.flags) : []);
    const x3 = cross(flow, `all ${s.res?.offers?.length ?? 0} Search offers: price math / ref integrity`, sweep.slice(0, 6).map(([x, a, b]) => `${flightKey(s.res, x)} ${famOf(s.res, x)}: ${[...a, ...b].join(', ')}`));
    const segsTxt = s1.flags?.seg?.map(z => `${z.pax} ${z.seg} ${z.cabin}/${z.priceClass}`).join('; ');
    rec(id, s.status !== 200 || !offer ? 'BLOCKED' : (x1.length || x2.length || sweep.length || s1.priceIssues.length) ? 'ISSUES' : 'PASS',
      `${label}: Search ${t(s)} (${s.res?.offers?.length ?? 0} offers, ${offs.length} matching); FareConfirm ${t(fc)}; chosen ${money(offer) ? JSON.stringify(money(offer)) : '-'}; segments ${segsTxt || '-'}; journeys ${offer ? journeysOf(s.res, offer).map(j => `${j.origin}-${j.destination} stops ${j.numberOfStops}`).join(', ') : '-'}; issues: ${[...s1.priceIssues, ...x1, ...x2, ...(sweep.length ? [`${sweep.length} offers with math/ref issues`] : [])].join('; ') || 'none (rbd empty everywhere)'}`, [s, fc]);
  }
}
if (BATCH === 'cleanup') await cleanupAll(); // voids every not-yet-voided PNR in the state file
save(); console.log('batch done', BATCH);
