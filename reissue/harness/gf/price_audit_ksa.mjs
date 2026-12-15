// Gulf Air (credentialsSelector KSA only) price-completeness audit of priceDetails / passengerFareBreakdown / modifyPrice (2026-12-15).
// Reads every NN_<Step>_req_res.json (HTTP 200, selector KSA) under the given roots and checks the arithmetic of each price object,
// plus Search -> FareConfirm -> Book -> Retrieve consistency per chain. Writes <out>/_price_audit.json and <out>/PRICE_AUDIT.md.
// usage: node price_audit_ksa.mjs <outDir> <root> [root...]
import fs from 'node:fs'; import path from 'node:path';
const [OUT, ...ROOTS] = process.argv.slice(2);
const EPS = 0.005; const a = (m) => (m && typeof m === 'object') ? m.amount : undefined; const c = (m) => (m && typeof m === 'object') ? m.currency : undefined;
const eq = (x, y) => typeof x === 'number' && typeof y === 'number' && Math.abs(x - y) < EPS;
const r2 = (x) => Math.round(x * 100) / 100; const sum = (l) => r2(l.reduce((s, v) => s + (Number(v) || 0), 0));
const files = [];
const walk = (d) => { for (const x of fs.readdirSync(d)) { const f = path.join(d, x); if (fs.statSync(f).isDirectory()) { if (!/^_superseded/.test(x)) walk(f); } else if (/^\d\d_.*_req_res\.json$/.test(x)) files.push(f); } };
for (const r of ROOTS) walk(path.resolve(r));
const V = []; const stats = {}; const bump = (ep, k, n = 1) => { (stats[ep] ||= {})[k] = ((stats[ep] ||= {})[k] || 0) + n; };
const viol = (rule, ep, f, j, where, detail) => V.push({ rule, ep, file: path.relative(process.cwd(), f).replace(/\\/g, '/'), cid: j.correlationId, at: j.executedAtUtc, where, detail });
const label = (f) => path.basename(f).replace(/^\d\d_/, '').replace(/_req_res\.json$/, '');
const prefixOf = (f, ep) => { const l = label(f); const i = l.indexOf(ep); return i > 0 ? l.slice(0, i) : ''; };
const countsFrom = (pax) => Object.fromEntries((pax || []).map(p => [p.passengerTypeCode, p.count]));
// collect all amount objects to check currency / null / decimals
const amounts = (o, out = [], p = '') => { if (o && typeof o === 'object') { if ('amount' in o && 'currency' in o) out.push([p, o]); else for (const [k, v] of Object.entries(o)) amounts(v, out, p ? `${p}.${k}` : k); } return out; };
const codeSum = (list, mult = 1, acc = {}) => { for (const t of list || []) acc[t.code] = r2((acc[t.code] || 0) + (a(t.amount) || 0) * mult); return acc; };
function checkOffer(ep, f, j, where, o, counts, cur) {
  bump(ep, 'priceObjects');
  const pd = o.priceDetails; const pfb = o.passengerFareBreakdown || [];
  if (!pd) { viol('P0 priceDetails missing', ep, f, j, where, 'no priceDetails'); return; }
  // currency / null / decimals / negative
  for (const [p, m] of amounts({ priceDetails: pd, passengerFareBreakdown: pfb.map(({ segmentDetails, ...x }) => x) })) {
    if (m.amount == null || m.currency == null) viol('C1 null amount or currency', ep, f, j, `${where}.${p}`, JSON.stringify(m));
    else { if (cur && m.currency !== cur) viol('C2 currency differs', ep, f, j, `${where}.${p}`, `${m.currency} (expected ${cur})`); if (Math.abs(m.amount * 100 - Math.round(m.amount * 100)) > 1e-6) viol('C3 more than 2 decimals', ep, f, j, `${where}.${p}`, m.amount); if (m.amount < 0) viol('C4 negative amount', ep, f, j, `${where}.${p}`, m.amount); }
  }
  const anc = (a(pd.totalAncillariesAmount) || 0) + (a(pd.totalSelectedSeatsAmount) || 0);
  if (!eq(a(pd.totalAmount), r2(a(pd.totalBaseAmount) + a(pd.totalTaxAmount) + anc))) viol('P1 total != base + tax (+anc/seat)', ep, f, j, `${where}.priceDetails`, `total ${a(pd.totalAmount)} vs base ${a(pd.totalBaseAmount)} + tax ${a(pd.totalTaxAmount)}${anc ? ' + anc/seat ' + anc : ''}`);
  const pdT = pd.taxesAndFees || [];
  if (pdT.length && !eq(sum(pdT.map(t => a(t.amount))), a(pd.totalTaxAmount))) viol('P2 sum(taxesAndFees) != totalTaxAmount', ep, f, j, `${where}.priceDetails`, `sum ${sum(pdT.map(t => a(t.amount)))} vs totalTaxAmount ${a(pd.totalTaxAmount)}; codes ${pdT.map(t => `${t.code}:${a(t.amount)}`).join(',')}`);
  if (!pdT.length && a(pd.totalTaxAmount) > 0) viol('P3 tax breakdown missing (taxesAndFees [] but tax > 0)', ep, f, j, `${where}.priceDetails`, `totalTaxAmount ${a(pd.totalTaxAmount)}`);
  if (a(pd.totalAmount) === 0 && ep !== 'Reshop') viol('P4 zero total', ep, f, j, `${where}.priceDetails`, 'totalAmount 0');
  if (!pfb.length) { viol('F0 passengerFareBreakdown missing', ep, f, j, where, 'empty'); return; }
  const sums = { tot: 0, base: 0, tax: 0 }; const alt = { tot: 0 }; const codes = {};
  const perType = {}; for (const e of pfb) perType[e.passengerTypeCode] = (perType[e.passengerTypeCode] || 0) + 1;
  for (const [i, e] of pfb.entries()) {
    const ea = (a(e.paxTotalAncillaryAmount) || 0) + (a(e.paxTotalSeatAmount) || 0);
    if (!eq(a(e.paxTotalAmount), r2(a(e.paxBaseAmount) + a(e.paxTotalTaxAmount) + ea))) viol('F1 paxTotal != paxBase + paxTax (+anc/seat)', ep, f, j, `${where}.pfb[${i}] ${e.passengerTypeCode}`, `paxTotal ${a(e.paxTotalAmount)} vs base ${a(e.paxBaseAmount)} + tax ${a(e.paxTotalTaxAmount)}${ea ? ' + anc/seat ' + ea : ''}`);
    const t = e.taxesAndFees || [];
    if (t.length && !eq(sum(t.map(x => a(x.amount))), a(e.paxTotalTaxAmount))) viol('F2 sum(pax taxesAndFees) != paxTotalTaxAmount', ep, f, j, `${where}.pfb[${i}] ${e.passengerTypeCode}`, `sum ${sum(t.map(x => a(x.amount)))} vs paxTotalTaxAmount ${a(e.paxTotalTaxAmount)}`);
    if (!t.length && a(e.paxTotalTaxAmount) > 0) viol('F3 pax tax breakdown missing', ep, f, j, `${where}.pfb[${i}] ${e.passengerTypeCode}`, `paxTotalTaxAmount ${a(e.paxTotalTaxAmount)}`);
    // multiplier: per-passenger entries (passengerRefId or one entry per passenger) -> 1; one entry per type -> count of that type
    const n = counts?.[e.passengerTypeCode]; const mult = e.passengerRefId || !n || perType[e.passengerTypeCode] === n ? 1 : n;
    if (!counts?.[e.passengerTypeCode] && !e.passengerRefId) bump(ep, 'unknownCount');
    sums.tot += (a(e.paxTotalAmount) || 0) * mult; sums.base += (a(e.paxBaseAmount) || 0) * mult; sums.tax += (a(e.paxTotalTaxAmount) || 0) * mult; alt.tot += a(e.paxTotalAmount) || 0;
    codeSum(t, mult, codes);
  }
  if (counts) for (const [ty, n] of Object.entries(counts)) if (!perType[ty]) viol('F4 passenger type missing from passengerFareBreakdown', ep, f, j, where, `${ty} x${n} requested, breakdown types ${Object.keys(perType).join(',')}`);
  const pdAnc = anc;
  if (!eq(r2(sums.tot), r2(a(pd.totalAmount)))) viol('S1 sum(pax totals x count) != priceDetails.totalAmount', ep, f, j, where, `sum ${r2(sums.tot)} (as listed, no multiplier: ${r2(alt.tot)}) vs total ${a(pd.totalAmount)}; counts ${JSON.stringify(counts || {})}`);
  if (!eq(r2(sums.base), a(pd.totalBaseAmount))) viol('S2 sum(pax base x count) != totalBaseAmount', ep, f, j, where, `sum ${r2(sums.base)} vs ${a(pd.totalBaseAmount)}`);
  if (!eq(r2(sums.tax), a(pd.totalTaxAmount))) viol('S3 sum(pax tax x count) != totalTaxAmount', ep, f, j, where, `sum ${r2(sums.tax)} vs ${a(pd.totalTaxAmount)}`);
  if (pdT.length && Object.keys(codes).length) { const pc = codeSum(pdT); const bad = [...new Set([...Object.keys(pc), ...Object.keys(codes)])].filter(k => !eq(pc[k] || 0, codes[k] || 0)); if (bad.length) viol('S4 per-code tax totals differ (priceDetails vs passengers)', ep, f, j, where, bad.map(k => `${k}: priceDetails ${pc[k] ?? 0} vs passengers ${codes[k] ?? 0}`).join('; ')); }
  void pdAnc;
}
function checkModify(ep, f, j, where, mp) {
  bump(ep, 'modifyPrice');
  const pen = a(mp.penalty), tp = a(mp.totalPayable), tpw = a(mp.totalPayableWithoutPenalty), bd = a(mp.baseDifference), td = a(mp.taxDifference);
  if (!eq(tp, r2(tpw + pen))) viol('M1 totalPayable != totalPayableWithoutPenalty + penalty', ep, f, j, where, `${tp} vs ${tpw} + ${pen}`);
  if (!eq(tpw, r2(bd + td))) viol('M2 totalPayableWithoutPenalty != baseDifference + taxDifference', ep, f, j, where, `${tpw} vs ${bd} + ${td}`);
  const t = mp.taxesAndFees || [];
  if (t.length && !eq(sum(t.map(x => a(x.amount))), td)) viol('M3 sum(modifyPrice.taxesAndFees) != taxDifference', ep, f, j, where, `sum ${sum(t.map(x => a(x.amount)))} vs taxDifference ${td}`);
  if (!t.length && td && td !== 0) viol('M4 modifyPrice tax breakdown missing (taxDifference != 0)', ep, f, j, where, `taxDifference ${td}`);
  const pf = mp.passengerFareBreakdown || [];
  if (pf.length) {
    const q = (e) => e.passengerQuantity ?? 1;
    const sPen = sum(pf.map(e => (a(e.penalty) || 0) * q(e))), sB = sum(pf.map(e => (a(e.paxBaseAmount) || 0) * q(e))), sT = sum(pf.map(e => (a(e.paxTotalTaxAmount) || 0) * q(e))), sTot = sum(pf.map(e => (a(e.paxTotalAmount) || 0) * q(e)));
    if (!eq(sPen, pen)) viol('M5 sum(pax penalty x qty) != penalty', ep, f, j, where, `${sPen} vs ${pen}`);
    if (!eq(sB, bd)) viol('M6 sum(pax base x qty) != baseDifference', ep, f, j, where, `${sB} vs ${bd}`);
    if (!eq(sT, td)) viol('M7 sum(pax tax x qty) != taxDifference', ep, f, j, where, `${sT} vs ${td}`);
    if (!eq(sTot, tp)) viol('M8 sum(pax total x qty) != totalPayable', ep, f, j, where, `${sTot} vs ${tp}`);
    for (const [i, e] of pf.entries()) if (!eq(a(e.paxTotalAmount), r2((a(e.paxBaseAmount) || 0) + (a(e.paxTotalTaxAmount) || 0) + (a(e.penalty) || 0)))) viol('M9 pax total != base + tax + penalty', ep, f, j, `${where}.pfb[${i}] ${e.passengerTypeCode}`, `${a(e.paxTotalAmount)} vs ${a(e.paxBaseAmount)} + ${a(e.paxTotalTaxAmount)} + ${a(e.penalty)}`);
  }
}
// ---- per file ----
const byDir = {}; for (const f of files) (byDir[path.dirname(f)] ||= []).push(f);
const chains = [];
for (const [dir, list] of Object.entries(byDir)) {
  list.sort(); const lastPax = {}; const chain = {};
  for (const f of list) {
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { continue; }
    if (j.credentialsSelector !== 'KSA' || j.httpStatus !== 200 || !j.response || typeof j.response !== 'object') continue;
    const ep = (j.endpoint || '').split('/').pop(); const R = j.response; const pre = prefixOf(f, ep);
    if (ep === 'Search' || ep === 'Reshop') lastPax[pre + ep] = countsFrom(j.request?.body?.passengers);
    const cur = 'SAR';
    if (ep === 'Search') { (R.offers || []).forEach((o, i) => checkOffer(ep, f, j, `offers[${i}]`, o, lastPax[pre + 'Search'], cur)); (chain[pre] ||= {}).search = { f, j }; }
    else if (ep === 'FareConfirm' && R.selectedOffer) { checkOffer(ep, f, j, 'selectedOffer', R.selectedOffer, lastPax[pre + 'Search'], cur); ((chain[pre] ||= {}).fc ||= []).push({ f, j }); }
    else if ((ep === 'Book' || ep === 'Retrieve' || ep === 'Exchange') && R.selectedOffer) { checkOffer(ep, f, j, 'selectedOffer', R.selectedOffer, null, cur); if (R.selectedOffer.modifyPrice) checkModify(ep, f, j, 'selectedOffer.modifyPrice', R.selectedOffer.modifyPrice); if (R.modifyPrice) checkModify(ep, f, j, 'modifyPrice', R.modifyPrice); const k = ep === 'Retrieve' ? 'rt' : ep.toLowerCase(); if (ep !== 'Retrieve' || !chain[pre]?.rt) (chain[pre] ||= {})[k] = { f, j }; }
    else if (ep === 'Reshop') (R.offers || []).forEach((o, i) => { const q = Object.fromEntries((o.modifyPrice?.passengerFareBreakdown || []).map(e => [e.passengerTypeCode, e.passengerQuantity])); checkOffer(ep, f, j, `offers[${i}]`, o, Object.keys(q).length ? q : lastPax[pre + 'Reshop'], cur); if (o.modifyPrice) checkModify(ep, f, j, `offers[${i}].modifyPrice`, o.modifyPrice); });
    else if (ep === 'Reprice' && R.selectedOffer) { const so = R.selectedOffer; const q = Object.fromEntries((so.modifyPrice?.passengerFareBreakdown || []).map(e => [e.passengerTypeCode, e.passengerQuantity])); checkOffer(ep, f, j, 'selectedOffer', so, Object.keys(q).length ? q : lastPax[pre + 'Reshop'], cur); if (so.modifyPrice) checkModify(ep, f, j, 'selectedOffer.modifyPrice', so.modifyPrice); }
  }
  // ---- chain consistency: Search offer -> FareConfirm -> Book -> first Retrieve ----
  for (const [pre, ch] of Object.entries(chain)) {
    for (const fc of ch.fc || []) {
      const s = ch.search; if (!s) continue; const id = fc.j.request?.body?.selectedOfferId; const so = (s.j.response.offers || []).find(o => o.offerId === id); if (!so) continue;
      const P = (o) => ({ tot: a(o.priceDetails?.totalAmount), base: a(o.priceDetails?.totalBaseAmount), tax: a(o.priceDetails?.totalTaxAmount) });
      const x = P(so), y = P(fc.j.response.selectedOffer);
      const types = (o) => Object.fromEntries((o.passengerFareBreakdown || []).map(e => [e.passengerTypeCode, `${a(e.paxTotalAmount)} (b${a(e.paxBaseAmount)}/t${a(e.paxTotalTaxAmount)})`]));
      chains.push({ dir: path.relative(process.cwd(), dir).replace(/\\/g, '/'), pre, step: 'Search->FareConfirm', a: x, b: y, delta: r2((y.tot ?? 0) - (x.tot ?? 0)), deltaBase: r2((y.base ?? 0) - (x.base ?? 0)), deltaTax: r2((y.tax ?? 0) - (x.tax ?? 0)), perTypeA: types(so), perTypeB: types(fc.j.response.selectedOffer), cidA: s.j.correlationId, cidB: fc.j.correlationId,
        codesA: (so.priceDetails?.taxesAndFees || []).map(t => t.code).sort().join(','), codesB: (fc.j.response.selectedOffer.priceDetails?.taxesAndFees || []).map(t => t.code).sort().join(',') });
    }
    const last = (ch.fc || [])[(ch.fc || []).length - 1];
    for (const [k, nm] of [['book', 'FareConfirm->Book'], ['rt', 'FareConfirm->Retrieve']]) {
      if (!last || !ch[k]) continue; const P = (o) => ({ tot: a(o.priceDetails?.totalAmount), base: a(o.priceDetails?.totalBaseAmount), tax: a(o.priceDetails?.totalTaxAmount) });
      const x = P(last.j.response.selectedOffer), y = P(ch[k].j.response.selectedOffer);
      chains.push({ dir: path.relative(process.cwd(), dir).replace(/\\/g, '/'), pre, step: nm, a: x, b: y, delta: r2(y.tot - x.tot), deltaBase: r2(y.base - x.base), deltaTax: r2(y.tax - x.tax), cidA: last.j.correlationId, cidB: ch[k].j.correlationId,
        codesA: (last.j.response.selectedOffer.priceDetails?.taxesAndFees || []).map(t => t.code).sort().join(','), codesB: (ch[k].j.response.selectedOffer.priceDetails?.taxesAndFees || []).map(t => t.code).sort().join(',') });
    }
  }
}
// ---- report ----
fs.mkdirSync(OUT, { recursive: true });
const byRule = {}; for (const v of V) ((byRule[v.rule] ||= {})[v.ep] ||= []).push(v);
fs.writeFileSync(path.join(OUT, '_price_audit.json'), JSON.stringify({ at: new Date().toISOString(), roots: ROOTS, files: files.length, stats, violations: V, chains }, null, 1));
const L = ['# Gulf Air price audit — credentialsSelector KSA (SAR), ne6, 2026-12-15', '', `Files scanned: ${files.length} (HTTP 200, selector KSA only). Price objects checked per endpoint: ${Object.entries(stats).map(([e, s]) => `${e} ${s.priceObjects || 0}${s.modifyPrice ? ` (+${s.modifyPrice} modifyPrice)` : ''}`).join(', ')}.`, '',
  '## Rule violations', '', '| Rule | Endpoint | Count | Example (file · correlation ID · detail) |', '|---|---|---|---|'];
for (const [rule, eps] of Object.entries(byRule).sort()) for (const [ep, list] of Object.entries(eps)) L.push(`| ${rule} | ${ep} | ${list.length} | ${list[0].file} · ${list[0].cid} · ${list[0].where}: ${String(list[0].detail).replace(/\|/g, '/').slice(0, 220)} |`);
if (!V.length) L.push('| none | | | |');
const grp = {}; for (const x of chains) (grp[x.step] ||= []).push(x);
L.push('', '## Chain consistency (same offer)', '', '| Step | Chains | Equal total | Total changed | Typical delta (total / base / tax) | Tax codes renamed |', '|---|---|---|---|---|---|');
for (const [st, l] of Object.entries(grp)) { const ch = l.filter(x => x.delta !== 0); const d = {}; for (const x of ch) { const k = `${x.delta} / ${x.deltaBase} / ${x.deltaTax}`; d[k] = (d[k] || 0) + 1; } L.push(`| ${st} | ${l.length} | ${l.length - ch.length} | ${ch.length} | ${Object.entries(d).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([k, n]) => `${k} (x${n})`).join('; ') || '-'} | ${l.filter(x => x.codesA !== x.codesB).length} |`); }
fs.writeFileSync(path.join(OUT, 'PRICE_AUDIT.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
