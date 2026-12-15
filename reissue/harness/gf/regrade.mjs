// Offline regrade of the "offers match requested route and date" check (harness defect in run_ne6.mjs: partial-change Reshop offers carry
// the whole itinerary, so each requested leg must match SOME journey of the offer, not journey[i]). Recomputed from the saved Reshop evidence.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.argv[2] || '../../../retests/gulfair_reissue_ne6_2026-12-14');
const fl = s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`;
for (const d of fs.readdirSync(ROOT).filter(x => /^GF-/.test(x))) {
  const rf = path.join(ROOT, d, '_result.json'); if (!fs.existsSync(rf)) continue; const R = JSON.parse(fs.readFileSync(rf, 'utf8'));
  const files = fs.readdirSync(path.join(ROOT, d)).filter(f => /^\d+_.*Reshop.*_req_res\.json$/.test(f)).sort();
  let changed = 0;
  const cand = files.map(f => ({ f, r: JSON.parse(fs.readFileSync(path.join(ROOT, d, f), 'utf8')) })).filter(x => x.r.httpStatus === 200 && x.r.response?.offers?.length && x.r.request?.body?.searchCriteria);
  const rc = R.checks.filter(k => /offers match requested route and date/.test(k.name));
  if (rc.length !== cand.length) { console.log(d, `skip: ${rc.length} route checks vs ${cand.length} Reshop-with-offers files`); continue; }
  for (const [i, k] of rc.entries()) {
    const pick = cand[i];
    if (!pick) continue;
    const res = pick.r.response, crit = pick.r.request.body.searchCriteria;
    const js = o => (o.offerJourneys || []).map(id => res.journeys[id]).filter(Boolean).map(j => j.segmentRefIds.map(s => res.flightSegments[s]).filter(Boolean));
    const bad = res.offers.filter(o => { const J = js(o); return crit.some(c => !J.some(j => j[0].origin === c.origin && j[j.length - 1].destination === c.destination && String(j[0].departureDateTime).slice(0, 10) === String(c.date).slice(0, 10))); });
    const nv = bad.length ? 'FAIL' : 'PASS';
    const nd = `${bad.length ? `${bad.length}/${res.offers.length} offers without a journey on the requested leg/date, e.g. ${js(bad[0]).flat().map(fl).join(' | ')}` : `every offer has a journey on ${crit.map(c => `${c.origin}-${c.destination} ${String(c.date).slice(0, 10)}`).join(' / ')}`} [regraded offline from ${pick.f}]`;
    if (nv !== k.verdict || !k.detail.includes('regraded')) { changed++; k.verdict = nv; k.detail = nd; }
  }
  if (changed) {
    const fails = R.checks.some(k => k.verdict === 'FAIL');
    if (R.verdict === 'FAIL' && !fails) R.verdict = R.checks.some(k => k.verdict === 'BLOCKED') ? 'PASS (partial)' : 'PASS';
    R.obs.push(`Regrade ${new Date().toISOString().slice(0, 19)}Z: route/date check recomputed (harness defect: partial-change offers carry the whole itinerary).`);
    fs.writeFileSync(rf, JSON.stringify(R, null, 1));
    // refresh the Checks table in _chain.md
    const cm = path.join(ROOT, d, '_chain.md'); let md = fs.readFileSync(cm, 'utf8');
    md = md.replace(/- \*\*Verdict: [^*]+\*\*/, `- **Verdict: ${R.verdict}**`).replace(/## Checks[\s\S]*?\n## Chain/, ['## Checks', '', '| # | Endpoint | Category | Check | Verdict | Detail |', '|---|---|---|---|---|---|', ...R.checks.map((k, i) => `| ${i + 1} | ${k.endpoint} | ${k.category} | ${k.name}${k.ref ? ` (${k.ref})` : ''} | ${k.verdict} | ${k.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} |`), '', '## Chain'].join('\n'));
    fs.writeFileSync(cm, md);
    console.log(d, 'regraded', changed, 'check(s); verdict', R.verdict);
  }
}
