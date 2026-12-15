// Re-grade checks that the first run marked "raw supplier payload in body" with the old detector
// (it matched the field name originalSupplierResponse even when the value was null).
// The response file of each such check is re-tested with the corrected detector; nothing else changes.
// Usage: node regrade_raw.mjs [root]
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(process.argv[2] || '../../../retests/amadeusndc_split_ne7_2026-12-15');
const rawXml = (res) => { const s = JSON.stringify(res ?? '').slice(0, 400000); return /<\?xml|soap:Envelope|<[A-Za-z]+:Envelope/i.test(s) || /"originalSupplierRe(quest|sponse)":"[^"]/i.test(s) || /"originalSupplierRe(quest|sponse)":\{/i.test(s); };
const SUFFIX = '; raw supplier payload in body';
const OK = [400, 401, 403, 404, 409, 422];
const log = [];
for (const d of fs.readdirSync(ROOT)) {
  const rf = path.join(ROOT, d, '_result.json'); if (!fs.existsSync(rf)) continue;
  const r = JSON.parse(fs.readFileSync(rf, 'utf8')); let changed = false;
  for (const k of r.checks) {
    if (!/raw supplier payload in body/.test(k.detail)) continue;
    const row = r.rows.find(x => x.cid === k.cid); if (!row) { log.push(`${d}: ${k.name}: no row for cid ${k.cid}`); continue; }
    const ev = JSON.parse(fs.readFileSync(path.join(ROOT, d, row.file), 'utf8'));
    if (rawXml(ev.response)) { log.push(`${d}: ${k.name}: real raw payload, kept FAIL`); continue; }
    const before = k.verdict;
    if (k.detail === 'raw supplier payload in body') { k.detail = 'clean'; k.verdict = 'PASS'; }
    else {
      k.detail = k.detail.replace(SUFFIX, '');
      // noSplit(): PASS when the status is a 4xx in the list and no new PNR was created
      if (!/NEW PNR CREATED/.test(k.detail) && OK.includes(ev.httpStatus)) k.verdict = 'PASS';
    }
    k.regraded = `2026-12-15: raw-payload detector fixed (field name with null value is not a payload); ${before} -> ${k.verdict}`;
    row.raw = false; changed = true; log.push(`${d}: ${k.name}: ${before} -> ${k.verdict}`);
  }
  if (!changed) continue;
  const old = r.verdict;
  if (old === 'FAIL' && !r.checks.some(k => k.verdict === 'FAIL')) r.verdict = r.checks.some(k => k.verdict === 'BLOCKED') ? 'BLOCKED' : 'PASS';
  if (old !== r.verdict) r.regradedVerdict = `${old} -> ${r.verdict} (raw-payload detector fix, 2026-12-15)`;
  fs.writeFileSync(rf, JSON.stringify(r, null, 1));
  // keep _chain.md in step: verdict line and check rows
  const mf = path.join(ROOT, d, '_chain.md'); let md = fs.readFileSync(mf, 'utf8');
  md = md.replace(/- \*\*Verdict: \w+\*\*/, `- **Verdict: ${r.verdict}**${old !== r.verdict ? ` (re-graded from ${old}: raw-payload detector fix)` : ''}`);
  md = md.replace(/\| # \| Check \|[\s\S]*?\n\n## Chain/, ['| # | Check | Verdict | Detail | Correlation ID |', '|---|---|---|---|---|',
    ...r.checks.map((k, i) => `| ${i + 1} | ${k.name} | ${k.verdict} | ${k.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} | ${k.cid || ''} |`), '', '## Chain'].join('\n'));
  fs.writeFileSync(mf, md);
  log.push(`${d}: case verdict ${old} -> ${r.verdict}`);
}
console.log(log.join('\n') || 'nothing to re-grade');
