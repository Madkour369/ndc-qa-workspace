// Gulf Air ne6 retest 2026-12-15: one structured retest comment per GF-BUG Notion card (statuses are not changed).
// usage: node retest_notion_20261215.mjs [dry]   -> <NEW>/_notion_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const NEW = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_retest_ne6_2026-12-15';
const DRY = process.argv[2] === 'dry';
const V = JSON.parse(fs.readFileSync(path.join(NEW, '_bug_verdicts.json'), 'utf8')).out;
const ADO = JSON.parse(fs.readFileSync(path.join(NEW, '_ado_result.json'), 'utf8')).out;
const NOTION = JSON.parse(fs.readFileSync(path.join(process.env.TEMP, 'gf_notion_now.json'), 'utf8'));
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const NOTE = {
  'GF-BUG-01': 'Partly changed, not fixed: Reshop penalties are no longer all 0 (ECONOMY LIGHT same-family 170, FALCON GOLD SMART 300) but they do not match the fare-rule change fees (331 and 588), and ECONOMY SMART is still 0 on Reshop and Reprice (fare rule 257).',
  'GF-BUG-02': 'Partly changed, not fixed: taxDifference is no longer always 0 (tax is now split, e.g. 2430 / 345), but baseDifference / taxDifference still equal the offer priceDetails base / tax instead of new minus original: against the original 560 / 360 the check expects 1870 / -15 and gets 2430 / 345 (15/20 offers). No credited original taxes are listed (taxesAndFees []).',
  'GF-BUG-05': 'Not fixed: Reshop priceDetails still show the amount due (ECONOMY SMART 0 vs Search 920; ECONOMY FLEX 140 vs Search 1060) on 20/20 offers.',
  'GF-BUG-06': 'Not fixed: 0/20 Reshop offers carry rulesAndPenalties / penalty text (priceClasses 4).',
  'GF-BUG-14': 'Partly fixed, not fixed: tickets now carry carrierCode "GF" (was null). Still open: Exchange marketingFlightNumber "0501" vs Reshop/Reprice "501".',
  'GF-BUG-08': 'Fixed: voidCapability now matches the real Void result. 46/46 fresh bookings: Book and Retrieve FullVoidOnlyAllowed, same-day Void 200. 10/10 reissued bookings: Exchange and Retrieve VoidNotAllowed, Void 409.',
  'GF-BUG-19': 'Fixed: Reshop with "2027-01-11T00:00:00+04:00" returns offers departing on 2027-01-11 (on 2026-12-14 the offset date returned the previous day).',
  'GF-BUG-17': 'Not fixed: Retrieve after a successful Void returns 409 NDC-INT-UNC-Z9999 "Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1" with OriginalSupplierRequest/Response (36/36 voided bookings).',
};
const out = [];
for (const v of V) {
  const n = NOTION.find(x => x.id === v.id); const a = ADO.find(x => x.id === v.id);
  const lines = [];
  for (const r of v.rows) {
    if (r.checks) for (const k of r.checks) lines.push(`- ${r.case.replace(/^TC\//, '')} · "${k.name}": ${k.now} · now: ${String(k.detail).slice(0, 220)}`);
    else if (r.summary) lines.push(`- ${r.case}: ${r.summary}`);
  }
  const cids = v.rows.flatMap(r => { const all = r.cids || []; const k = all.filter(x => !/^([A-Za-z0-9]+_)?(Search|FareConfirm|AddPassengerDetails|Book|Retrieve)=/.test(x)); return (k.length ? k : all).slice(0, 4); }).concat(v.rows.flatMap(r => r.cids ? [] : (r.sample || []).map(s => `${s.pnr}: ${s.retrieveCid ? 'Retrieve ' + s.retrieveCid + ', Void ' + s.voidCid : 'Retrieve ' + s.cid}`))).slice(0, 12);
  const fixed = v.verdict === 'Fixed';
  const adoTxt = fixed ? (a?.ado ? `ADO: Bug #${a.ado} created under User Story #83678 (assigned to Ahmed Aboraya, Resolved / Fixed, ${a.attached} call files attached).` : 'ADO: not created (see QC).') : 'ADO: no Bug created under #83678 (not fixed); no other ADO item touched.';
  const body = [`QC retest 2026-12-15 on ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), GulfAir, selector UAE, 09:13-09:33 UTC: ${fixed ? 'FIXED (verified)' : v.verdict === 'Not Fixed' ? 'NOT FIXED' : 'INCONCLUSIVE'}.`,
    NOTE[v.id] || '', 'Checks (each failed on 2026-12-14):', ...lines, `Correlation IDs: ${cids.join('; ')}`, adoTxt,
    `Evidence: retests/gulfair_retest_ne6_2026-12-15/ (one fresh PNR per case, raw staging payloads, credentials redacted). Notion status not changed (${n?.status}).`].filter(Boolean).join('\n');
  const chunks = []; for (let i = 0; i < body.length; i += 1900) chunks.push({ type: 'text', text: { content: body.slice(i, i + 1900) } });
  const rec = { id: v.id, verdict: v.verdict, notionStatus: n?.status, ado: fixed ? a?.ado : null, len: body.length };
  if (!DRY) { const r = await fetch('https://api.notion.com/v1/comments', { method: 'POST', headers: H, body: JSON.stringify({ parent: { page_id: n.pid }, rich_text: chunks.slice(0, 90) }) }); rec.status = r.status; if (r.status >= 300) rec.error = JSON.stringify(await r.json()).slice(0, 300); }
  else rec.text = body;
  out.push(rec); console.log(v.id, v.verdict, n?.status, 'len', body.length, rec.status ?? 'dry', rec.error ?? '');
}
if (!DRY) fs.writeFileSync(path.join(NEW, '_notion_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
else fs.writeFileSync(path.join(process.env.TEMP, 'gf_notion_dry.json'), JSON.stringify(out, null, 1));
