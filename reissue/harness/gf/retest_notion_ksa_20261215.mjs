// Gulf Air ne6 KSA-only retest 2026-12-15: one retest comment per GF-BUG Notion card (Issue Tracking 42f64d547cab801e8ff7c4b3aa8de0fd).
// Statuses are NOT changed. "Won't fix" cards are kept as reported findings (QC does not dismiss them as non-bugs).
// usage: node retest_notion_ksa_20261215.mjs [dry]   -> <NEW>/_notion_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const NEW = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_retest_ne6_ksa_2026-12-15';
const DRY = process.argv[2] === 'dry';
const VJ = JSON.parse(fs.readFileSync(path.join(NEW, '_bug_verdicts.json'), 'utf8')); const V = VJ.out;
const ADO = JSON.parse(fs.readFileSync(path.join(NEW, '_ado_result.json'), 'utf8')).out;
const CARDS = JSON.parse(fs.readFileSync(path.join(process.env.TEMP, 'gf_notion_now.json'), 'utf8'));
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const NOTE = {
  'GF-BUG-01': 'Not fixed under KSA (SAR): same-family Reshop penalties do not equal the fare-rule change fees: ECONOMY LIGHT 169 vs fee 338, FALCON GOLD SMART 301 vs fee 601, ECONOMY SMART 0 vs fee 263 (Reshop and Reprice). FLEX / FALCON GOLD FLEX 0 = fee 0 (correct).',
  'GF-BUG-02': 'Not fixed under KSA: baseDifference / taxDifference still equal the offer priceDetails instead of new minus original (13/18 offers: new 144/0 vs original 594/372 -> expected -450/-372, got 144/0). No credited original taxes listed (taxesAndFees []).',
  'GF-BUG-05': 'Not fixed under KSA: Reshop priceDetails show the amount due, not the fare (18/18 offers; ECONOMY SMART 0 vs Search 966 SAR, ECONOMY FLEX 144 vs Search 1109 SAR).',
  'GF-BUG-06': 'Not fixed under KSA: 0/20 Reshop offers carry rulesAndPenalties / penalty text.',
  'GF-BUG-14': 'Partly fixed, still not fixed under KSA: tickets carry carrierCode "GF"; Exchange marketingFlightNumber is "0501" vs "501" in Reshop/Reprice.',
  'GF-BUG-08': 'FIXED under KSA: 46/46 fresh bookings Book voidCapability FullVoidOnlyAllowed and same-day Void 200 (36 voided before any Exchange); 10/10 reissued bookings: Exchange and Retrieve VoidNotAllowed, Void 409.',
  'GF-BUG-19': 'FIXED under KSA: Reshop with "2027-01-11T00:00:00+04:00" returns 200 with every offer departing on 2027-01-11.',
  'GF-BUG-17': 'Not fixed under KSA: Retrieve after a successful Void returns 409 NDC-INT-UNC-Z9999 "Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1" with the raw supplier payload (36/36 voided bookings).',
  'GF-BUG-13': 'Not retested: this bug is specific to the EGY credentialsSelector, which is excluded from the KSA-only run. Last result (2026-12-15 09:13 UTC run, EGY): still failing ("Unable to switch to EGP"). Finding stays open.',
};
const out = [];
for (const v of V) {
  const c = CARDS.find(x => x.id === v.id);
  const pg = await (await fetch(`https://api.notion.com/v1/pages/${c.pid}`, { headers: H })).json();
  const status = pg.properties?.Status?.status?.name ?? pg.properties?.Status?.select?.name ?? c.status;
  const a = ADO.find(x => x.id === v.id);
  const fixed = v.verdict === 'Fixed';
  const lines = [];
  for (const r of v.rows) {
    if (r.checks) for (const k of r.checks) lines.push(`- ${r.case.replace(/^TC\//, '')} · "${k.name}": ${k.now} · now: ${String(k.detail).slice(0, 200)}`);
    else if (r.summary) lines.push(`- ${r.case}: ${r.summary}`);
  }
  const cids = v.rows.flatMap(r => { const all = r.cids || []; const k = all.filter(x => !/^([A-Za-z0-9]+_)?(Search|FareConfirm|AddPassengerDetails|Book|Retrieve)=/.test(x)); return (k.length ? k : all).slice(0, 4); })
    .concat(v.rows.flatMap(r => r.cids ? [] : (r.sample || []).map(s => `${s.pnr}: ${s.retrieveCid ? 'Retrieve ' + s.retrieveCid + ', Void ' + s.voidCid : 'Retrieve ' + s.cid}`))).slice(0, 12);
  const verdictTxt = fixed ? 'FIXED (verified)' : v.verdict === 'Not Fixed' ? 'NOT FIXED' : v.verdict.toUpperCase();
  const nt = /Not testable/.test(v.verdict);
  const adoTxt = nt ? 'ADO: nothing created or changed under #83678 (not retested under KSA); no other ADO item touched.' : fixed ? `ADO: Bug #${a.ado} under User Story #83678 (assigned to Ahmed Aboraya, ${a.state}) kept; KSA retest comment + ${a.attached} KSA call files added.`
    : 'ADO: nothing created or changed under #83678 (not fixed); no other ADO item touched.';
  const wf = nt ? `QC position: this card stays a reported finding (not retestable under KSA-only; the last EGY result still failed). "${status}" is a triage decision, not a confirmation that the behaviour is correct, so QC is not closing or dismissing it as a non-bug.` : /won.?t fix/i.test(status) && !fixed ? `QC position: this card stays a reported finding. It still reproduces on ne6 under KSA; "${status}" is a triage decision, not a confirmation that the behaviour is correct, so QC is not closing or dismissing it as a non-bug.` : '';
  const body = [`QC retest 2026-12-15 (KSA credentials only) on ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), GulfAir, credentialsSelector KSA (SAR), 11:25-11:42 UTC: ${verdictTxt}.`,
    'UAE and EGY credentials were excluded for this run (blocked before sending; 556 calls with KSA, 0 with UAE/EGY). This KSA result supersedes the earlier UAE-selector retest comment of today.',
    NOTE[v.id] || '', lines.length ? 'Checks (each failed on 2026-12-14):' : '', ...lines, cids.length ? `Correlation IDs: ${cids.join('; ')}` : '', adoTxt, wf,
    `Evidence: retests/gulfair_retest_ne6_ksa_2026-12-15/ (one fresh PNR per case, raw staging payloads, credentials redacted). Notion status not changed (${status}).`].filter(Boolean).join('\n');
  const chunks = []; for (let i = 0; i < body.length; i += 1900) chunks.push({ type: 'text', text: { content: body.slice(i, i + 1900) } });
  const rec = { id: v.id, verdict: v.verdict, notionStatus: status, ado: fixed ? a?.ado : null, len: body.length };
  if (!DRY) { const r = await fetch('https://api.notion.com/v1/comments', { method: 'POST', headers: H, body: JSON.stringify({ parent: { page_id: c.pid }, rich_text: chunks.slice(0, 90) }) }); rec.status = r.status; if (r.status >= 300) rec.error = JSON.stringify(await r.json()).slice(0, 300); }
  else rec.text = body;
  out.push(rec); console.log(v.id, v.verdict, '|', status, '| len', body.length, rec.status ?? 'dry', rec.error ?? '');
}
fs.writeFileSync(DRY ? path.join(process.env.TEMP, 'gf_notion_ksa_dry.json') : path.join(NEW, '_notion_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
