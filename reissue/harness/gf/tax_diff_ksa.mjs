// Gulf Air KSA: tax difference between the original booking and the reissued one (2026-12-15).
// For each chain with an HTTP 200 Exchange: original taxes (Retrieve before reissue) vs the new fare
// (Reprice selectedOffer, Exchange, Retrieve after exchange), against the taxDifference / baseDifference
// that Reshop (selected offer), Reprice and Exchange report in modifyPrice. Per tax code and per passenger type too.
// usage: node tax_diff_ksa.mjs <outDir> <chainDir> [chainDir...]
import fs from 'node:fs'; import path from 'node:path';
const [OUT, ...DIRS] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const A = x => (x && typeof x === 'object' ? x.amount : x) ?? null;
const rd = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
const codes = tf => { const m = {}; for (const t of tf || []) m[t.code] = +((m[t.code] || 0) + A(t.amount)).toFixed(2); return m; };
const pdOf = pd => pd && { total: A(pd.totalAmount), base: A(pd.totalBaseAmount), tax: A(pd.totalTaxAmount), codes: codes(pd.taxesAndFees) };
const mpOf = m => m && { totalPayable: A(m.totalPayable), withoutPenalty: A(m.totalPayableWithoutPenalty), baseDiff: A(m.baseDifference), taxDiff: A(m.taxDifference), penalty: A(m.penalty), codes: codes(m.taxesAndFees),
  pax: (m.passengerFareBreakdown || []).map(p => ({ type: p.passengerTypeCode, qty: p.passengerQuantity, total: A(p.paxTotalAmount), base: A(p.paxBaseAmount), tax: A(p.paxTotalTaxAmount), penalty: A(p.penalty), codes: codes(p.taxesAndFees) })) };
const perType = pfb => { const m = {}; for (const p of pfb || []) { const k = p.passengerTypeCode; m[k] ??= { n: 0, base: A(p.paxBaseAmount), tax: A(p.paxTotalTaxAmount), codes: codes(p.taxesAndFees) }; m[k].n++; } return m; };
const diffCodes = (a, b) => { const out = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = +((b[k] || 0) - (a[k] || 0)).toFixed(2); if (d) out[k] = d; } return out; };
const rows = [];
for (const d of DIRS) {
  const fs_ = fs.readdirSync(d).filter(f => /^\d\d_.*_req_res\.json$/.test(f)).sort();
  const ok = f => rd(d, f).httpStatus === 200;
  const ex = fs_.find(f => /Exchange/.test(f) && ok(f)); if (!ex) continue;
  const exJ = rd(d, ex);
  const rp = fs_.filter(f => /Reprice/.test(f) && ok(f) && f < ex).find(f => rd(d, f).response?.responseId === exJ.request.body.responseId) || fs_.filter(f => /Reprice/.test(f) && ok(f) && f < ex).pop();
  const rpJ = rd(d, rp);
  const rs = fs_.filter(f => /Reshop/.test(f) && ok(f) && f < rp).pop(); const rsJ = rd(d, rs);
  const before = fs_.filter(f => /Retrieve/.test(f) && ok(f) && f < rs).pop(); const bJ = rd(d, before).response;
  const after = fs_.find(f => /Retrieve/.test(f) && f > ex && ok(f)); const aJ = after ? rd(d, after).response : null;
  const rsOffer = (rsJ.response.offers || []).find(o => o.offerId === rpJ.request.body.selectedOfferId);
  const orig = pdOf(bJ.selectedOffer?.priceDetails || bJ.priceDetails);
  const neu = { reprice: pdOf(rpJ.response.selectedOffer?.priceDetails), exchange: pdOf(exJ.response.selectedOffer?.priceDetails || exJ.response.priceDetails), retrieveAfter: aJ && pdOf(aJ.selectedOffer?.priceDetails || aJ.priceDetails) };
  const ref = neu.retrieveAfter || neu.exchange || neu.reprice;
  const reported = { reshop: mpOf(rsOffer?.modifyPrice), reprice: mpOf(rpJ.response.selectedOffer?.modifyPrice), exchange: mpOf(exJ.response.selectedOffer?.modifyPrice || exJ.response.modifyPrice) };
  const exp = { taxDiff: +(ref.tax - orig.tax).toFixed(2), baseDiff: +(ref.base - orig.base).toFixed(2), totalDiff: +(ref.total - orig.total).toFixed(2), codeDiff: diffCodes(orig.codes, ref.codes) };
  const ptB = perType(bJ.selectedOffer?.passengerFareBreakdown || bJ.passengerFareBreakdown), ptA = aJ ? perType(aJ.selectedOffer?.passengerFareBreakdown || aJ.passengerFareBreakdown) : perType(exJ.response.selectedOffer?.passengerFareBreakdown);
  const paxExp = Object.fromEntries(Object.keys(ptB).map(k => [k, { n: ptB[k].n, taxDiff: ptA[k] ? +(ptA[k].tax - ptB[k].tax).toFixed(2) : null, baseDiff: ptA[k] ? +(ptA[k].base - ptB[k].base).toFixed(2) : null, codeDiff: ptA[k] ? diffCodes(ptB[k].codes, ptA[k].codes) : null }]));
  const issues = [];
  for (const [st, m] of Object.entries(reported)) {
    if (!m) continue;
    if (exp.taxDiff !== 0 && m.taxDiff === 0) issues.push(`${st}: taxDifference 0 but new tax - original tax = ${exp.taxDiff}`);
    else if (m.taxDiff !== null && Math.abs(m.taxDiff - exp.taxDiff) > 0.01 && exp.taxDiff > 0) issues.push(`${st}: taxDifference ${m.taxDiff} vs expected ${exp.taxDiff}`);
    if (Object.keys(exp.codeDiff).length && !Object.keys(m.codes).length) issues.push(`${st}: modifyPrice.taxesAndFees [] while tax codes changed ${JSON.stringify(exp.codeDiff)}`);
    if (exp.totalDiff > 0 && m.withoutPenalty !== null && Math.abs(m.withoutPenalty - exp.totalDiff) > 0.01) issues.push(`${st}: totalPayableWithoutPenalty ${m.withoutPenalty} vs new total - original total ${exp.totalDiff}`);
    if (exp.totalDiff > 0 && m.baseDiff !== null && Math.abs(m.baseDiff - exp.baseDiff) > 0.01) issues.push(`${st}: baseDifference ${m.baseDiff} vs expected ${exp.baseDiff}`);
  }
  const rel = p => path.relative(process.cwd(), path.join(d, p)).replace(/\\/g, '/');
  rows.push({ chain: path.relative(process.cwd(), d).replace(/\\/g, '/'), files: { before: rel(before), reshop: rel(rs), reprice: rel(rp), exchange: rel(ex), after: after && rel(after) },
    cids: { before: rd(d, before).correlationId, reshop: rsJ.correlationId, reprice: rpJ.correlationId, exchange: exJ.correlationId, after: after && rd(d, after).correlationId },
    paxTypes: Object.fromEntries(Object.entries(ptB).map(([k, v]) => [k, v.n])), cabinFamily: { before: Object.values(bJ.priceClasses || {})[0]?.name, after: aJ && Object.values(aJ.priceClasses || {})[0]?.name },
    orig, neu, expected: exp, paxExpected: paxExp, reported, issues });
}
fs.writeFileSync(path.join(OUT, '_tax_diff.json'), JSON.stringify(rows, null, 1));
const L = ['# Gulf Air KSA — tax difference, original booking vs reissued booking', '', `Chains with an HTTP 200 Exchange: ${rows.length}. Original = Retrieve before reissue; new = Retrieve after Exchange (else Exchange, else Reprice).`, '',
  '| Chain | Pax | Original total/base/tax | New total/base/tax | Expected taxDiff | Reported taxDiff (Reshop / Reprice / Exchange) | Tax codes changed | Issues |', '|---|---|---|---|---|---|---|---|'];
for (const r of rows) L.push(`| ${r.chain.split('/').slice(-1)[0]} | ${Object.entries(r.paxTypes).map(([k, v]) => v + k).join('+')} | ${r.orig.total}/${r.orig.base}/${r.orig.tax} | ${(r.neu.retrieveAfter || r.neu.exchange).total}/${(r.neu.retrieveAfter || r.neu.exchange).base}/${(r.neu.retrieveAfter || r.neu.exchange).tax} | ${r.expected.taxDiff} | ${['reshop', 'reprice', 'exchange'].map(k => r.reported[k]?.taxDiff ?? '-').join(' / ')} | ${JSON.stringify(r.expected.codeDiff)} | ${r.issues.length} |`);
L.push('', '## Issues per chain', '');
for (const r of rows) { L.push(`### ${r.chain}`, `cids: before ${r.cids.before} · Reshop ${r.cids.reshop} · Reprice ${r.cids.reprice} · Exchange ${r.cids.exchange} · after ${r.cids.after || '-'}`); for (const i of r.issues) L.push(`- ${i}`); if (!r.issues.length) L.push('- none'); L.push(''); }
fs.writeFileSync(path.join(OUT, 'TAX_DIFF.md'), L.join('\n'));
console.log(L.slice(0, 4 + rows.length + 2).join('\n'));
