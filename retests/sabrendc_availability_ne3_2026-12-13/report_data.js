// Data loader for the ne3 SabreNDC retest report (2026-12-13). Builds the case/finding model consumed by the
// report-template renderer taken verbatim from availability/scripts/report-tools/build.js (see make_report.js).
// Timing: only this run's own per-call timestamps (executedAtUtc = request sent, durationMs) from the evidence files.
const fs = require('fs'), path = require('path');
module.exports = function load(DIR, esc, escBr) {
  const R = JSON.parse(fs.readFileSync(path.join(DIR, 'retest_results.json'), 'utf8')).results;
  const ADO = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(DIR, 'ado_bugs_64107.json'), 'utf8')).bugs.map(b => [String(b.id), b]));
  const BASE = 'https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/';
  const ado = id => `https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/${id}`;
  const ST = { PASS: 'PASS', FAIL: 'FAIL/DEFECT', INCONCLUSIVE: 'BLOCKED' };
  // QC grading notes added on top of the runner's automatic verdict (the verdict itself is unchanged)
  const NOTE = {
    67501: 'Blocked: every SabreNDC SelectAvailability on ne3 returned 409 "No NDC offer matches the selected flights and booking classes", so no FareConfirm could be reached to compare the priced class/cabin.',
    67503: 'Only own-metal segments were returned (0 codeshares), so the codeshare case of the bug could not be exercised.',
    67510: 'Every booking class on 4 routes showed seatsAvailable 9, so no low-seat class existed to test the filter; no violation found.',
    67512: 'Minor: for a bookingClassId taken from another journey the 400 message says "Unknown journeyRefId \'P1-J0\'" (the valid journey) instead of naming the bookingClassId. The control select (QR1310 Y) itself returned 409, see SELPROBE.',
    66132: 'XXX-JED and HBE-LHR now return HTTP 200 (no error), so the error responses checked were the 400 date validation, the 400 unknown-id select and the 409 supplier select.',
    67500: 'Partly fixed: the no-service route (HBE-LHR) now returns pageNumber 1 with one empty originDestinations entry; the unknown airport XXX-JED is still accepted with HTTP 200 instead of 400.',
    67499: 'Values are not printed in this report; the saved evidence has them redacted. Password and wsse:BinarySecurityToken are masked by the API; wsse:Username and Organization (SessionCreateRQ) and eb:CPAId (PCC) are returned in clear.',
  };
  const callsOf = id => fs.readdirSync(path.join(DIR, id)).filter(f => /_req_res\.json$/.test(f)).sort().map(f => ({ f, r: JSON.parse(fs.readFileSync(path.join(DIR, id, f), 'utf8')) }));
  const cases = [], findings = [], unknowns = [], notRepro = [];
  const ids = [...Object.keys(ADO).filter(id => R[id]), 'SELPROBE'];
  for (const id of ids) {
    const res = R[id], a = ADO[id], calls = callsOf(id);
    const traces = calls.map(({ f, r }) => { const s = Date.parse(r.executedAtUtc); return { name: f.replace(/^\d+_/, '').replace(/_req_res\.json$/, ''), method: 'POST', url: r.endpoint.replace(/^POST\s+/, ''), status: r.httpStatus, ms: r.durationMs, start: s, end: s + r.durationMs, cid: r.correlationId, echoed: r.responseCorrelationId === r.correlationId, ids: [] }; });
    const focus = calls[calls.length - 1];
    const respStr = JSON.stringify(focus.r.response?.body ?? focus.r.response, null, 2);
    const isProbe = id === 'SELPROBE';
    const c = {
      id: isProbe ? 'SAB3-PROBE-SELECT' : `SAB3-RT-${id}`,
      title: isProbe ? 'Probe – SabreNDC SelectAvailability can price economy offers returned by Availability (observation, no ADO bug)' : `Retest #${id} ${a.title}`,
      statusRaw: ST[res.result], typeRaw: isProbe ? 'Integration' : 'Retest', funcCat: isProbe ? 'Observation' : 'Bug Retest',
      module: [...new Set(traces.map(t => t.url.split('/').pop()))].join(' / '), method: 'POST', endpoint: focus.r.endpoint.replace(/^POST\s+/, ''),
      pre: isProbe ? 'Not an ADO bug: run to explain why #67501 is blocked.' : `ADO state before retest: ${a.state} (${a.reason}). Read-only retest: ADO state, comments, attachments and board not changed (user request).`,
      data: `Headers: x-api-key=<staging key>; Client-Id=NDC-Core; Content-Type=application/json; CorrelationId=<GUID per call>. Supplier SabreNDC, credentialsSelector EGY. Evidence: ${id}/`,
      steps: traces.map((t, i) => `${i + 1}. ${t.name} → HTTP ${t.status} (${t.ms} ms)`),
      exp: res.expected, actual: res.actual + (NOTE[id] ? '\nQC note: ' + NOTE[id] : ''),
      http: [...new Set(traces.map(t => t.status))].join(' / '), exec: 'Live API', at: traces[0]?.start ?? null,
      pri: isProbe ? '' : a.severity, src: isProbe ? '' : `ADO #${id}`, files: `${id}/ (${calls.length} request/response files)`, bugs: isProbe ? [] : [`#${id}`], last: '',
      corr: traces.map(t => `${t.name}=${t.cid}`).join('; '),
      retest: isProbe ? null : { verdict: { PASS: 'FIXED', FAIL: 'REPRODUCES', INCONCLUSIVE: 'BLOCKED' }[res.result], before: a.state, after: `${a.state} (unchanged)` },
      traces, req: focus.r.request.body, evName: traces[traces.length - 1].name,
      resp: respStr.length > 6000 ? respStr.slice(0, 6000) + `\n… truncated (${respStr.length} characters); full response in ${id}/${focus.f}` : JSON.parse(respStr),
      reqNote: 'Request headers sent: x-api-key=&lt;redacted&gt;, Client-Id=NDC-Core, Content-Type=application/json, CorrelationId (per call).',
      extraEvidence: `<div><b>Evidence files:</b> ${calls.map(({ f }) => `<a href="${esc(id + '/' + f)}" target="_blank">${esc(f)}</a>`).join(' &middot; ')}</div>${isProbe ? '' : `<div><b>ADO work item:</b> <a href="${ado(id)}" target="_blank" rel="noopener">#${id}</a> &middot; ${esc(a.state)} (${esc(a.reason)}) &middot; not changed by this retest</div>`}`,
    };
    cases.push(c);
    const tcRef = ` <span class="mono">(<a href="#tc-${esc(c.id)}">${esc(c.id)}</a>)</span>`;
    const ev = `<details class="evidence"><summary>Expected &middot; correlation IDs &middot; evidence</summary><div class="ev-body"><div><b>Expected:</b> ${escBr(res.expected)}</div><div><b>Calls:</b><br>${traces.map((t, i) => `${i + 1}. ${esc(t.name)} ${t.status} <code>${esc(t.cid)}</code>`).join('<br>')}</div>${c.extraEvidence}</div></details>`;
    const head = isProbe ? '' : `<a href="${ado(id)}" target="_blank" rel="noopener">#${id}</a> ${esc(a.title)}`;
    const state = isProbe ? '' : `<div><b>Status:</b> ADO state ${esc(a.state)} &rarr; ${esc(a.state)} (unchanged, read-only retest) &middot; retest verdict: ${c.retest.verdict}</div>`;
    const body = `<div>${escBr(res.actual)}</div>${NOTE[id] ? `<div><b>QC note:</b> ${escBr(NOTE[id])}</div>` : ''}`;
    if (isProbe) findings.push(`<div class="finding defect"><div class="kind">Defect &mdash; observed in this run, not logged in ADO</div>\nSabreNDC SelectAvailability on ne3 returns 409 NDC-INT-UNC-Z9999 "No NDC offer matches the selected flights and booking classes" for every selection tried (10 of 10 across SAB3-PROBE-SELECT, SAB3-RT-67501 and the SAB3-RT-67512 control). Related: <a href="${ado(67491)}" target="_blank" rel="noopener">#67491</a> (Closed, parent #69731).${tcRef}\n${body}\n${ev}\n</div>`);
    else if (res.result === 'FAIL') findings.push(`<div class="finding defect"><div class="kind">Defect &mdash; #${id} still reproduces (retest of a tracked bug, not new)</div>\n${head}${tcRef}\n${state}\n${body}\n${ev}\n</div>`);
    else if (res.result === 'PASS') notRepro.push(`<div class="finding" style="border:1px solid var(--good);background:var(--good-wash)"><div class="kind">Verified fixed &mdash; #${id}</div>\n${head}${tcRef}\n${state}\n${body}\n${ev}\n</div>`);
    else unknowns.push(`<div class="finding unknown_resolution"><div class="kind">Unknown-resolution &mdash; #${id} (BLOCKED)</div>\n${head}${tcRef}\n${state}\n${body}\n${ev}\n</div>`);
  }
  const hd = { h1: 'SabreNDC Availability – retest of the 12 child bugs of User Story #64107 on ne3 (2026-12-13)', supplier: 'SabreNDC', cred: 'EGY', base: BASE,
    subLinked: `Parent User Story <a href="${ado(64107)}" target="_blank" rel="noopener">#64107</a> Sabre NDC Availability Flow Implementation (Closed) &middot; ne3 Container App ${esc(BASE)} &middot; API v2 &middot; Availability / SelectAvailability / FareConfirm only (no Book, no PNRs) &middot; read-only toward ADO (no state, comment or board change)` };
  const notes = `<ul><li>Runner <code>run_ne3_sabrendc.mjs</code>; machine-readable results <code>retest_results.json</code>; consoles <code>run_console.log</code> (first pass) and <code>run_console_pass2.log</code>.</li>
<li>#66121, #66132 and #67510 were re-run in a second pass with more routes (first pass: #66121 found no multi-page search, #66132 hit no supplier error, #67510 used one route). Their first-pass evidence was replaced, so the first-pass calls are not counted as Test Case Execution; that time falls under Other / Overhead in the Time Breakdown.</li>
<li>Evidence keeps raw staging payloads; only credentials are redacted (x-api-key, Sabre Username / Password / Organization / CPAId / BinarySecurityToken in debug XML). Credential scan: 53 files, 0 findings.</li></ul>`;
  return { hd, cases, findings, unknowns, notRepro, notes,
    coverageExtra: [`12 ADO bug retests (all Closed in ADO) + 1 SelectAvailability probe`],
    descExtra: [`Result: ${Object.keys(ADO).filter(i => R[i]?.result === 'PASS').length} verified fixed, ${Object.keys(ADO).filter(i => R[i]?.result === 'FAIL').length} still reproduce (#67499, #67500), ${Object.keys(ADO).filter(i => R[i]?.result === 'INCONCLUSIVE').length} blocked (#67501)`] };
};
