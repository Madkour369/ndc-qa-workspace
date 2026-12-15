// Gulf Air ne6 retest 2026-12-15: files the VERIFIED FIXED GF-BUGs as ADO Bugs, children of User Story #83678,
// assigned to Ahmed Aboraya, with the retest proof and the full call chain attached (one file per call, prefix GF-BUG-NN_).
// Same format as the AirCairo #83724/#83725 bugs: created, then State Resolved / Resolved Reason Fixed (verified by QC).
// Not-fixed bugs are never touched. Skips a bug whose title already exists under #83678 (no duplicates).
// usage: node retest_ado_20261215.mjs [dry]   -> <NEW>/_ado_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const NEW = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_retest_ne6_2026-12-15';
const OLD = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const DRY = process.argv[2] === 'dry';
const ORG = 'https://dev.azure.com/tilde-technology/NDCIntegrations'; const PARENT = 83678;
const ASSIGNEE = 'ahmed.aboraya@systemswondertraveleg.onmicrosoft.com';
const PAT = fs.readFileSync(path.join(os.homedir(), '.ndc', 'ado_pat.txt'), 'utf8').trim();
const AH = { Authorization: 'Basic ' + Buffer.from(':' + PAT).toString('base64') };
const BASE = 'https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/';
const B = JSON.parse(fs.readFileSync(path.join(OLD, '_gf_bugs.json'), 'utf8'));
const V = JSON.parse(fs.readFileSync(path.join(NEW, '_bug_verdicts.json'), 'utf8')).out;
const NOTION = JSON.parse(fs.readFileSync(path.join(process.env.TEMP, 'gf_notion_now.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SEV = { Critical: '1 - Critical', High: '2 - High', Medium: '3 - Medium', Low: '4 - Low' }, PRI = { Critical: 1, High: 1, Medium: 2, Low: 3 };
const tcDir = id => 'TC/' + fs.readdirSync(path.join(NEW, 'TC')).find(x => x.startsWith(id + '_'));
// the evidence chains per fixed bug (folder, file prefix, what it proves)
const CHAINS = {
  'GF-BUG-08': [['GF-COM-02', '', 'fresh booking: Book and Retrieve say FullVoidOnlyAllowed and the same-day Void succeeds'],
    [tcDir('79538'), 'PostExchange_', 'after an Exchange: Exchange and Retrieve say VoidNotAllowed and Void is refused (409), so the value matches the real result']],
  'GF-BUG-19': [[tcDir('79594'), '', 'Reshop date with a +04:00 offset searches the requested day']],
};
const PROOF = {
  'GF-BUG-08': (v) => `Every fresh booking of the retest reports the real void capability: ${v.rows.find(r => r.summary)?.summary}. Book voidCapability FullVoidOnlyAllowed on 46/46 bookings. After an Exchange, Exchange and Retrieve say VoidNotAllowed and Void returns 409 on 10/10 reissued bookings. On 2026-12-14 a fresh booking said VoidNotAllowed (Retrieve cid a95bce3f-539e-4466-824f-25b5f3a05147) and Void then returned 200 (cid 6fd5254d-c264-4386-b53e-71b6a9dc7676).`,
  'GF-BUG-19': (v) => { const k = v.rows[0].checks[0]; return `Reshop with date "2027-01-11T00:00:00+04:00" returns offers departing on 2027-01-11 (20 offers, HTTP 200). Check "${k.name}": ${k.now} (${k.detail}). On 2026-12-14 the same request type returned the previous day (${k.old}).`; },
};
const files = (dir) => fs.readdirSync(path.join(NEW, dir)).filter(f => /_req_res\.json$|^_chain\.md$/.test(f)).sort((a, b) => (a === '_chain.md') - (b === '_chain.md') || a.localeCompare(b));
const rows = (dir, pre, id) => files(dir).filter(f => f !== '_chain.md').map(f => { const j = JSON.parse(fs.readFileSync(path.join(NEW, dir, f), 'utf8')); return j.correlationId ? { step: f.replace(/_req_res\.json$/, ''), ep: j.endpoint, http: j.httpStatus, cid: j.correlationId, at: j.executedAtUtc, file: `${id}_${pre}${f}` } : { step: f.replace(/_req_res\.json$/, ''), ep: 'Retrieve / Void / Retrieve (cleanup)', http: [j.retrieveBefore?.status, j.void?.status, j.retrieveAfter?.status].join(' / '), cid: [j.retrieveBefore?.correlationId, j.void?.correlationId, j.retrieveAfter?.correlationId].filter(Boolean).join(', '), at: j.retrieveBefore?.at, file: `${id}_${pre}${f}` }; });
// existing children of #83678 (duplicate guard)
const pj = await (await fetch(`${ORG}/_apis/wit/workitems/${PARENT}?$expand=relations&api-version=7.1`, { headers: AH })).json();
const kids = (pj.relations || []).filter(x => x.rel === 'System.LinkTypes.Hierarchy-Forward').map(x => x.url.split('/').pop());
const kidTitles = kids.length ? (await (await fetch(`${ORG}/_apis/wit/workitems?ids=${kids.join(',')}&fields=System.Id,System.Title&api-version=7.1`, { headers: AH })).json()).value.map(x => ({ id: x.id, t: x.fields['System.Title'] })) : [];
const out = [];
for (const v of V.filter(x => x.verdict === 'Fixed')) {
  const b = B.bugs.find(x => x.id === v.id); const n = NOTION.find(x => x.id === v.id);
  const title = `[GulfAir][Reissue][${b.endpoint}] – ${b.title}`.slice(0, 255);
  const dup = kidTitles.find(x => x.t === title);
  if (dup) { out.push({ id: v.id, ado: dup.id, action: 'already present under #83678 (not re-created)' }); console.log(v.id, 'exists', dup.id); continue; }
  const chains = CHAINS[v.id].map(([dir, pre, what]) => ({ dir, pre, what, rows: rows(dir, pre, v.id) }));
  const pnrs = [...new Set(chains.flatMap(c => { const r = JSON.parse(fs.readFileSync(path.join(NEW, c.dir, '_result.json'), 'utf8')); return (r.pnrs || []).map(p => `${p.pnr} (${p.voided ? 'voided' : 'still active: reissued ticket, Void refused'})`); }))];
  const table = chains.map(c => `<div><b>${esc(c.pre ? c.pre.replace(/_$/, '') + ' chain' : 'Main chain')} (${esc(c.dir)}): ${esc(c.what)}</b></div><table border=1 cellpadding=3><tr><th>#</th><th>Step</th><th>Endpoint</th><th>HTTP</th><th>Correlation ID</th><th>Executed (UTC)</th><th>File</th></tr>${c.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.step)}</td><td>${esc(r.ep)}</td><td>${esc(r.http)}</td><td>${esc(r.cid)}</td><td>${esc(r.at)}</td><td>${esc(r.file)}</td></tr>`).join('')}</table>`).join('<br>');
  const repro = `<div><b>Status: VERIFIED FIXED on ne6 (Container App) on 2026-12-15.</b> Logged by QC in Notion as ${esc(v.id)} (found 2026-12-14 on ne6, Notion status &quot;${esc(n?.status)}&quot;, <a href="${esc(n?.url)}">card</a>); filed in ADO as Resolved after the live retest passed.</div>
<div><b>Original issue (2026-12-14):</b> ${esc(b.actual)}</div><div><b>Expected:</b> ${esc(b.expected)}</div>
<div><b>Retest result (2026-12-15):</b> ${esc(PROOF[v.id](v))}</div>
<div><b>Environment of the retest:</b> ne6 Container App ${esc(BASE)}, supplier GulfAir (TPConnects), credentialsSelector UAE, API v2. PNR(s): ${esc(pnrs.join(', '))}.</div>
<div><b>Original repro steps:</b><br>${esc(b.repro).replace(/\n/g, '<br>')}</div>
<div><b>Retest calls (one attached file per call, prefix ${esc(v.id)}_; raw staging payloads, only credentials redacted: x-api-key, bookingToken, agency/agent ids, TPConnects apiKey/secretKey):</b></div>${table}`;
  const rec = { id: v.id, title, files: chains.flatMap(c => files(c.dir).map(f => `${v.id}_${c.pre}${f}`)), pnrs };
  if (DRY) { rec.reproLen = repro.length; out.push(rec); console.log(v.id, 'DRY', title, rec.files.length, 'files'); continue; }
  const ops = [['System.Title', title], ['System.AssignedTo', ASSIGNEE], ['System.AreaPath', 'NDCIntegrations\\Integration-1 Unit 3'], ['System.IterationPath', pj.fields['System.IterationPath']],
    ['Microsoft.VSTS.Common.Severity', SEV[b.severity]], ['Microsoft.VSTS.Common.Priority', PRI[b.severity]], ['Microsoft.VSTS.TCM.ReproSteps', repro],
    ['Microsoft.VSTS.TCM.SystemInfo', `Environment: ne6 Container App (${BASE}). Supplier GulfAir (TPConnects), credentialsSelector UAE, API v2. Found and retested on ne6 (2026-12-14 / 2026-12-15).`]].map(([f, val]) => ({ op: 'add', path: `/fields/${f}`, value: val }));
  ops.push({ op: 'add', path: '/relations/-', value: { rel: 'System.LinkTypes.Hierarchy-Reverse', url: `${ORG}/_apis/wit/workItems/${PARENT}` } });
  const c = await fetch(`${ORG}/_apis/wit/workitems/$Bug?api-version=7.1`, { method: 'POST', headers: { ...AH, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify(ops) });
  const cj = await c.json(); if (c.status >= 300) { rec.error = `create ${c.status} ${(cj.message || '').slice(0, 300)}`; out.push(rec); console.log(v.id, rec.error); continue; }
  rec.ado = cj.id; rec.url = cj._links?.html?.href; console.log(v.id, 'created', cj.id);
  const att = [];
  for (const ch of chains) for (const f of files(ch.dir)) {
    const name = `${v.id}_${ch.pre}${f}`;
    const u = await fetch(`${ORG}/_apis/wit/attachments?fileName=${encodeURIComponent(name)}&api-version=7.1`, { method: 'POST', headers: { ...AH, 'Content-Type': 'application/octet-stream' }, body: fs.readFileSync(path.join(NEW, ch.dir, f)) });
    const uj = await u.json(); if (u.status >= 300) { att.push(`${name}: upload ${u.status}`); continue; }
    att.push({ op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: uj.url, attributes: { name } } });
  }
  const bad = att.filter(x => typeof x === 'string'); const ok = att.filter(x => typeof x !== 'string');
  const a = await fetch(`${ORG}/_apis/wit/workitems/${cj.id}?api-version=7.1`, { method: 'PATCH', headers: { ...AH, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify(ok) });
  rec.attached = a.status < 300 ? ok.length : 0; rec.attachErrors = bad.concat(a.status >= 300 ? [`link ${a.status}`] : []);
  const s = await fetch(`${ORG}/_apis/wit/workitems/${cj.id}?api-version=7.1`, { method: 'PATCH', headers: { ...AH, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify([{ op: 'add', path: '/fields/System.State', value: 'Resolved' }, { op: 'add', path: '/fields/Microsoft.VSTS.Common.ResolvedReason', value: 'Fixed' }]) });
  const sj = await s.json(); rec.state = sj.fields?.['System.State'] || `error ${s.status} ${(sj.message || '').slice(0, 200)}`;
  out.push(rec); console.log(v.id, '#' + cj.id, 'attached', rec.attached, 'errors', rec.attachErrors.length, 'state', rec.state);
}
if (!DRY) fs.writeFileSync(path.join(NEW, '_ado_result.json'), JSON.stringify({ at: new Date().toISOString(), parent: PARENT, out }, null, 1));
