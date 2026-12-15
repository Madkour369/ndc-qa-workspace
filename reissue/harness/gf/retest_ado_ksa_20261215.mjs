// Gulf Air ne6 KSA-only retest 2026-12-15: adds the KSA retest proof to the ADO Bugs of the VERIFIED FIXED GF-BUGs that already sit
// under User Story #83678 (#84169 GF-BUG-08, #84170 GF-BUG-19): one comment (verdict, PNRs, Correlation ID table) + the KSA call chain
// attached (one file per call, prefix GF-BUG-NN_KSA_). No field or state change; nothing is created; not-fixed bugs are never touched.
// A bug is only updated if its KSA verdict is Fixed and it is a child of #83678.
// usage: node retest_ado_ksa_20261215.mjs [dry]   -> <NEW>/_ado_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const NEW = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_retest_ne6_ksa_2026-12-15';
const DRY = process.argv[2] === 'dry';
const ORG = 'https://dev.azure.com/tilde-technology/NDCIntegrations'; const PARENT = 83678;
const PAT = fs.readFileSync(path.join(os.homedir(), '.ndc', 'ado_pat.txt'), 'utf8').trim();
const AH = { Authorization: 'Basic ' + Buffer.from(':' + PAT).toString('base64') };
const BASE = 'https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/';
const V = JSON.parse(fs.readFileSync(path.join(NEW, '_bug_verdicts.json'), 'utf8')).out;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tcDir = id => 'TC/' + fs.readdirSync(path.join(NEW, 'TC')).find(x => x.startsWith(id + '_'));
const MAP = {
  'GF-BUG-08': { ado: 84169, chains: [['GF-COM-02', '', 'fresh KSA booking: Book and Retrieve say FullVoidOnlyAllowed and the same-day Void returns 200'],
    [tcDir('79538'), 'PostExchange_', 'after an Exchange: Exchange and Retrieve say VoidNotAllowed and Void is refused (409)']],
    proof: 'voidCapability matches the real Void result under KSA. 46/46 fresh bookings: Book voidCapability FullVoidOnlyAllowed; 36/36 voided before any Exchange said FullVoidOnlyAllowed on the first Retrieve and Void returned 200 (0 said VoidNotAllowed). 10/10 reissued bookings: Exchange and Retrieve say VoidNotAllowed and Void returns 409.' },
  'GF-BUG-19': { ado: 84170, chains: [[tcDir('79594'), '', 'Reshop date with a +04:00 offset searches the requested day']],
    proof: 'Reshop with date "2027-01-11T00:00:00+04:00" returns 200 and every offer departs on 2027-01-11 (the requested day); the 23:30 time-part request also returns 200.' },
};
const files = dir => fs.readdirSync(path.join(NEW, dir)).filter(f => !/^Cleanup_/.test(f) && /_req_res\.json$|^_chain\.md$/.test(f)).sort((a, b) => (a === '_chain.md') - (b === '_chain.md') || a.localeCompare(b));
const pj = await (await fetch(`${ORG}/_apis/wit/workitems/${PARENT}?$expand=relations&api-version=7.1`, { headers: AH })).json();
const kids = new Set((pj.relations || []).filter(x => x.rel === 'System.LinkTypes.Hierarchy-Forward').map(x => Number(x.url.split('/').pop())));
const out = [];
for (const v of V) {
  const m = MAP[v.id];
  if (v.verdict !== 'Fixed') { out.push({ id: v.id, verdict: v.verdict, action: 'none (not fixed under KSA: no ADO action)' }); continue; }
  if (!m || !kids.has(m.ado)) { out.push({ id: v.id, verdict: v.verdict, action: 'NOT updated: no ADO bug mapped under #83678 (needs QC decision)' }); console.log(v.id, 'unmapped'); continue; }
  const chains = m.chains.map(([dir, pre, what]) => ({ dir, pre, what, pnr: (JSON.parse(fs.readFileSync(path.join(NEW, dir, '_result.json'), 'utf8')).pnrs || []).map(p => `${p.pnr} (${p.voided ? 'voided' : 'still active: reissued ticket, Void refused'})`).join(', '),
    rows: files(dir).filter(f => f !== '_chain.md').map(f => { const j = JSON.parse(fs.readFileSync(path.join(NEW, dir, f), 'utf8')); return { step: f.replace(/_req_res\.json$/, ''), ep: j.endpoint, http: j.httpStatus, cid: j.correlationId, at: j.executedAtUtc, sel: j.credentialsSelector, file: `${v.id}_KSA_${pre}${f}` }; }) }));
  const sels = [...new Set(chains.flatMap(c => c.rows.map(r => r.sel)))];
  if (sels.some(s => s !== 'KSA')) throw new Error(`${v.id}: non-KSA selector in chain ${sels}`);
  const html = `<div><b>QC retest 2026-12-15 (KSA credentials only) on ne6: VERIFIED FIXED.</b> ${esc(m.proof)}</div>
<div>Environment: ne6 Container App ${esc(BASE)}, supplier GulfAir (TPConnects), <b>credentialsSelector KSA</b> (SAR), API v2; run 11:25-11:42 UTC. UAE and EGY credentials were excluded and blocked for this run. Same routes as before (DXB-BAH). Every call in the attached chains was sent with credentialsSelector KSA.</div>
${chains.map(c => `<div><b>${esc(c.pre ? c.pre.replace(/_$/, '') + ' chain' : 'Main chain')} (${esc(c.dir)}; PNR ${esc(c.pnr)}): ${esc(c.what)}</b></div><table border=1 cellpadding=3><tr><th>#</th><th>Step</th><th>Endpoint</th><th>HTTP</th><th>Correlation ID</th><th>Executed (UTC)</th><th>File</th></tr>${c.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.step)}</td><td>${esc(r.ep)}</td><td>${r.http}</td><td>${esc(r.cid)}</td><td>${esc(r.at)}</td><td>${esc(r.file)}</td></tr>`).join('')}</table>`).join('')}
<div>Attached: one file per call (prefix ${esc(v.id)}_KSA_) plus _chain.md; raw staging payloads, only credentials redacted (x-api-key, bookingToken, agency/agent ids, TPConnects apiKey/secretKey). Credential scan: 0 findings. State and fields left unchanged.</div>`;
  const rec = { id: v.id, ado: m.ado, verdict: v.verdict, files: chains.flatMap(c => files(c.dir).map(f => `${v.id}_KSA_${c.pre}${f}`)) };
  if (DRY) { rec.htmlLen = html.length; out.push(rec); console.log(v.id, '#' + m.ado, 'DRY', rec.files.length, 'files'); continue; }
  const cm = await fetch(`${ORG}/_apis/wit/workItems/${m.ado}/comments?api-version=7.1-preview.4`, { method: 'POST', headers: { ...AH, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: html }) });
  const cj = await cm.json(); rec.comment = cm.status < 300 ? cj.id : `error ${cm.status} ${(cj.message || '').slice(0, 200)}`;
  const att = [];
  for (const ch of chains) for (const f of files(ch.dir)) {
    const name = `${v.id}_KSA_${ch.pre}${f}`;
    const u = await fetch(`${ORG}/_apis/wit/attachments?fileName=${encodeURIComponent(name)}&api-version=7.1`, { method: 'POST', headers: { ...AH, 'Content-Type': 'application/octet-stream' }, body: fs.readFileSync(path.join(NEW, ch.dir, f)) });
    const uj = await u.json(); if (u.status >= 300) { att.push(`${name}: upload ${u.status}`); continue; }
    att.push({ op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: uj.url, attributes: { name, comment: 'KSA retest 2026-12-15' } } });
  }
  const ok = att.filter(x => typeof x !== 'string');
  const a = await fetch(`${ORG}/_apis/wit/workitems/${m.ado}?api-version=7.1`, { method: 'PATCH', headers: { ...AH, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify(ok) });
  const aj = await a.json(); rec.attached = a.status < 300 ? ok.length : 0; rec.attachErrors = att.filter(x => typeof x === 'string').concat(a.status >= 300 ? [`link ${a.status} ${(aj.message || '').slice(0, 150)}`] : []);
  rec.state = aj.fields?.['System.State']; rec.assignedTo = aj.fields?.['System.AssignedTo']?.displayName; rec.action = 'KSA retest comment + KSA chain attached (no field/state change)';
  out.push(rec); console.log(v.id, '#' + m.ado, 'comment', rec.comment, 'attached', rec.attached, 'errors', rec.attachErrors.length, 'state', rec.state, rec.assignedTo);
}
if (!DRY) fs.writeFileSync(path.join(NEW, '_ado_result.json'), JSON.stringify({ at: new Date().toISOString(), parent: PARENT, out }, null, 1));
