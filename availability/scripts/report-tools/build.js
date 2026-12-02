// Re-renders every Availability QA report into the constant report-template / time-breakdown-template shape.
// Usage: node build.js <sourceDir> <outDir> <reportTemplate> <tbTemplate>
const fs = require('fs'), path = require('path');
const loadEmbedded = require('./load_embedded.js');
const [SRC, OUT, TPL_MAIN_P, TPL_TB_P] = process.argv.slice(2);
const TPL_MAIN = fs.readFileSync(TPL_MAIN_P, 'utf8'), TPL_TB = fs.readFileSync(TPL_TB_P, 'utf8');
fs.mkdirSync(OUT, { recursive: true });

// ---------- template slices (verbatim) ----------
const cut = (s, a, b) => { const i = s.indexOf(a); if (i < 0) throw new Error('marker not found: ' + a); const j = b ? s.indexOf(b, i) : s.length; if (j < 0) throw new Error('marker not found: ' + b); return s.slice(i, j); };
const EXT_CSS = `/* --- extension (2026-11-25): EDGE CASE + NOT EXECUTED statuses and evidence tables used by the Availability QA reports --- */
.scard .val.edge{ color:var(--warning); }
.scard .val.ne{ color:var(--ink-muted); }
.swatch.edge{ background:var(--warning); }
.swatch.ne{ background:var(--ink-muted); }
.cc.edge{ color:var(--warning); }
.cc.ne{ color:var(--ink-muted); }
.tc.EDGE{ border-left-color:var(--warning); }
.tc.NE{ border-left-color:var(--ink-muted); }
.badge.EDGE{ background:var(--warning-wash); color:var(--warning); }
.badge.NE{ background:var(--surface-2); color:var(--ink-muted); }
.ev-scroll{ overflow-x:auto; }
.ev-table{ border-collapse:collapse; width:100%; font-size:12px; margin:6px 0; }
.ev-table th,.ev-table td{ border-top:1px solid var(--line); padding:4px 6px; text-align:left; vertical-align:top; overflow-wrap:anywhere; }
.ev-thumb{ max-width:100%; border:1px solid var(--line); border-radius:6px; margin-top:6px; }
`;
const MAIN_HEAD = cut(TPL_MAIN, '<!DOCTYPE html>', '</style>') + EXT_CSS + '</style>\n</head><body><div class="wrap">\n';
const MAIN_TAIL = '\n</div>\n' + cut(TPL_MAIN, '<!-- GENERIC SCRIPT');
const TB_HEAD = cut(TPL_TB, '<!DOCTYPE html>', '</style>') + '</style>\n</head><body><div class="wrap">\n';
const TB_TAIL = cut(TPL_TB, '<div class="tb-modal js-hidden" id="tbModal"');

// ---------- helpers ----------
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escBr = s => esc(s).replace(/\r?\n/g, '<br>');
// strip tags AND decode entities, so later esc() never double-escapes (&amp;amp;)
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const pad = n => String(n).padStart(2, '0');
const fmtUTC = ms => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`; };
const hms = ms => { const d = new Date(ms); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };
const dur = ms => { let s = Math.round(ms / 1000); const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60; return h ? `${h}h ${m}m ${s}s` : m ? `${m}m ${s}s` : `${s}s`; };
const pct = (a, b) => (b ? (a / b * 100) : 0).toFixed(1) + '%';
function parseCSV(t) {
  t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  const h = rows.shift(); return rows.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] == null ? '' : r[i]])));
}
const toSteps = s => { if (Array.isArray(s)) return s.map(String); s = String(s || '').trim(); if (!s) return [];
  let parts = s.split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (parts.length > 1) return parts;
  parts = s.split(/\s(?=\d{1,2}[.)]\s)/).map(x => x.trim()).filter(Boolean); return parts; };
const json = o => typeof o === 'string' ? o : JSON.stringify(o, null, 2);

// statuses (extension keeps the original five labels; never re-maps a result)
const ST = { 'PASS': 'PASS', 'FAIL/DEFECT': 'FAIL', 'BLOCKED': 'BLOCKED', 'EDGE CASE': 'EDGE', 'NOT EXECUTED': 'NE' };
const ST_ORDER = [['PASS', 'pass', 'Passed', 'passed', 'good'], ['FAIL', 'fail', 'Failed', 'failed', 'critical'], ['BLOCKED', 'blocked', 'Blocked', 'blocked', 'serious'], ['EDGE', 'edge', 'Edge Case', 'edge case', 'warning'], ['NE', 'ne', 'Not Executed', 'not executed', 'ink-muted']];
const ST_LABEL = { PASS: 'PASS', FAIL: 'FAIL/DEFECT', BLOCKED: 'BLOCKED', EDGE: 'EDGE CASE', NE: 'NOT EXECUTED' };
// test-type categories (template list + two extensions)
const CATS = [['positive', 'Positive', '&#9989;'], ['negative', 'Negative', '&#10060;'], ['validation', 'Validation', '&#9745;&#65039;'], ['boundary', 'Boundary', '&#128207;'], ['business-rule', 'Business Rule', '&#9878;&#65039;'], ['regression', 'Regression', '&#128257;'], ['security', 'Security', '&#128274;'], ['integration', 'Integration', '&#128279;'], ['documentation', 'Documentation', '&#128196;'], ['flow', 'Flow', '&#128256;'], ['performance', 'Performance / Reliability', '&#9201;&#65039;'], ['not-executable', 'Not Executable', '&#9208;&#65039;']];
const CAT_RULES = [[/^positive\/validation$/i, 'validation'], [/^positive$/i, 'positive'], [/^negative/i, 'negative'], [/^(boundary|edge\/boundary|edge|edge case)$/i, 'boundary'], [/^end-to-end flow$/i, 'flow'], [/^business rule$/i, 'business-rule'], [/^(validation|contract|protocol|data consistency|data accuracy|data)$/i, 'validation'], [/^(regression|retest|defect)$/i, 'regression'], [/^security/i, 'security'], [/^integration$/i, 'integration'], [/^(performance|reliability|non-functional)$/i, 'performance'], [/^blocked$/i, 'not-executable']];
const catOf = type => { const t = String(type || '').split(' - ')[0].trim(); for (const [re, slug] of CAT_RULES) if (re.test(t)) return slug; throw new Error('No category rule for test type "' + type + '"'); };

// ---------- old-report HTML parsing ----------
const sections = h => h.split('<section>').slice(1).map(s => { s = s.slice(0, s.lastIndexOf('</section>') >= 0 ? s.indexOf('</section>') : s.length); return { title: strip((s.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1]), html: s.replace(/<h2[^>]*>[\s\S]*?<\/h2>/, '') }; });
const rowsOf = tblHtml => [...((tblHtml.match(/<tbody>([\s\S]*?)<\/tbody>/) || [])[1] || '').matchAll(/<tr([^>]*)>([\s\S]*?)<\/tr>/g)].map(m => ({ attrs: m[1], cells: [...m[2].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(x => x[1]) }));
const headOf = tblHtml => [...((tblHtml.match(/<thead>([\s\S]*?)<\/thead>/) || [])[1] || '').matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(x => strip(x[1]));
const missing = new Set();
function fixMedia(html) { // existing screenshots stay inline; files missing on disk become a visible note (no broken image)
  html = html.replace(/<a href="([^"]+)" target="_blank"><img class="(?:thumb|ev-thumb)"[^>]*><\/a>/g, (m, src) => fs.existsSync(path.join(SRC, decodeURIComponent(src))) ? m.replace('class="thumb"', 'class="ev-thumb"') : (missing.add(src), `<div class="rr-note">Screenshot not found on disk: ${esc(src)}</div>`));
  html = html.replace(/<a href="(evidence[^"]+)"([^>]*)>([^<]*)<\/a>/g, (m, src, a, t) => fs.existsSync(path.join(SRC, decodeURIComponent(src))) ? m : (missing.add(src), `${t} <span class="rr-note">(file not found on disk: ${esc(src)})</span>`));
  return html;
}
const restyle = h => fixMedia(String(h || '')
  .replace(/class="pill ok"/g, 'class="badge PASS"').replace(/class="pill bad"/g, 'class="badge FAIL"').replace(/class="pill warn"/g, 'class="badge EDGE"').replace(/class="pill mut"/g, 'class="badge NE"').replace(/class="pill[^"]*"/g, 'class="badge"')
  .replace(/<table id="[^"]*"/g, '<table').replace(/<table(?![^>]*class=)/g, '<table class="ev-table"')
  .replace(/<div class="scroll">/g, '<div class="ev-scroll">').replace(/<details>/g, '<details class="evidence">')
  .replace(/ style="color:#fff"/g, '').replace(/<div class="bar"[\s\S]*?<\/div>/g, ''));

// ---------- unified model builders ----------
function traceModel(t) { const end = Date.parse(t.at); const ms = Number(t.ms) || 0;
  return { name: t.call, method: t.method || '', url: t.url || t.endpoint || '', status: t.status, ms, end, start: end - ms, cid: t.correlationId,
    echoed: t.echoed === true || (t.correlationIdEchoed && t.correlationIdEchoed === t.correlationId),
    ids: ['transactionId', 'responseId', 'availabilityId', 'offerId', 'pnr'].filter(k => t[k]).map(k => [k, String(t[k])]) }; }
function fromMaster(c) {
  return { id: c.id, title: c.title, statusRaw: c.status, typeRaw: c.type, funcCat: c.cat, module: c.module, method: '', endpoint: c.endpoint,
    pre: c.pre, data: c.data, steps: toSteps(c.steps), exp: c.exp, actual: c.actual, http: c.http, exec: c.exec, at: c.at ? Date.parse(c.at) : null,
    pri: c.pri, src: (c.src || []).join(', '), files: (c.files || []).join(', '), bugs: c.bugs || [], last: c.last,
    traces: (c.trace || []).filter(t => t.at).map(traceModel), req: c.req, resp: c.resp, evName: c.evName };
}
function fromGalAv(c, csvRow) {
  return { id: c.id, title: c.title, statusRaw: c.status, typeRaw: csvRow ? csvRow.Scenario_Type : c.category, funcCat: c.category, module: csvRow ? csvRow.Module : '', method: csvRow ? csvRow.HTTP_Method : '', endpoint: c.endpoint,
    pre: c.preconditions, data: csvRow ? csvRow.Request_Headers_And_Payload_Summary : '', steps: toSteps(c.steps), exp: c.expected, actual: c.actual, http: '', exec: 'Live API',
    at: null, pri: c.priority, src: '', files: '', bugs: [], last: '', corr: csvRow ? csvRow.Trace_IDs : '',
    traces: (c.evidence.traces || []).filter(t => t.at).map(traceModel), req: c.evidence.request, resp: c.evidence.response, reqNote: 'Request headers sent: x-api-key=&lt;redacted&gt;, Client-Id=NDC-Core, CorrelationId (header values other than CorrelationId were not stored).' };
}
function fromCSV(r) {
  return { id: r.Test_Case_ID, title: r.Test_Title, statusRaw: r.Status, typeRaw: r.Scenario_Type, funcCat: r.Category, module: r.Module, method: r.HTTP_Method, endpoint: r.Endpoint,
    pre: r.Preconditions, data: r.Request_Headers_And_Payload_Summary, steps: toSteps(r.Test_Steps), exp: r.Expected_Result, actual: r.Actual_Result, http: r.HTTP_Status, exec: r.Execution_Type,
    at: r.Executed_At_UTC ? Date.parse(r.Executed_At_UTC) : null, pri: r.Priority, src: r.Source_Test_Case_IDs, files: r.Source_Files, bugs: r.Bug_IDs ? [r.Bug_IDs] : [], /* verbatim string, never re-joined */
    last: r.Last_Known_Result_Earlier_Run, corr: r.Correlation_IDs, retest: r.Retest_Verdict ? { verdict: r.Retest_Verdict, before: r.ADO_State_Before, after: r.ADO_State_After } : null, traces: [] };
}

// ---------- card rendering ----------
function card(c, ctx) {
  const cls = ST[c.statusRaw]; if (!cls) throw new Error(`${c.id}: unknown status "${c.statusRaw}"`);
  const label = ST_LABEL[cls];
  const hasPanel = c.req != null || c.resp != null;
  const ev = [];
  const kv = (k, v) => { if (v != null && String(v).trim() !== '') ev.push(`<div><b>${k}:</b> ${escBr(v)}</div>`); };
  kv('Test type', c.typeRaw); kv('Functional category', c.funcCat); kv('Priority', c.pri); kv('Execution', c.exec);
  if (c.at) kv('Executed at (UTC)', new Date(c.at).toISOString()); kv('HTTP status', c.http);
  kv('Correlation IDs', c.corr); if (c.bugs.length) kv('Bug IDs', c.bugs.join(', '));
  kv('Source test case IDs', c.src); kv('Source files', c.files); kv('Last known result (earlier run)', c.last);
  if (c.retest) kv('Retest verdict', `${c.retest.verdict} (ADO state ${c.retest.before || '-'} → ${c.retest.after || '-'})`);
  if (c.extraEvidence) ev.push(c.extraEvidence);
  let hops = '';
  if (c.traces.length) {
    hops = `<details class="hops"><summary>Hops (${c.traces.length})</summary>\n` + c.traces.map((t, i) =>
      `<div class="hop"><span class="badge">HTTP ${esc(t.status)}</span> <span class="hop-endpoint">${i + 1}. ${esc(t.name)}</span>
<div class="hd"><b>Request:</b> ${esc((t.method ? t.method + ' ' : '') + t.url)}</div>
<div class="hd"><b>Response:</b> HTTP ${esc(t.status)} &middot; ${t.ms} ms &middot; received ${esc(new Date(t.end).toISOString())}</div>
<div class="hd"><b>Evidence:</b> CorrelationId <span class="mono">${esc(t.cid)}</span>${t.echoed ? ' (echoed)' : ''}${t.ids.map(([k, v]) => ` &middot; ${k} <span class="mono">${esc(v)}</span>`).join('')}</div>
</div>`).join('\n') + '\n</details>';
  } else if (c.callList && c.callList.length) {
    hops = `<details class="hops"><summary>Hops (${c.callList.length})</summary>\n` + c.callList.map(h =>
      `<div class="hop">${h.status ? `<span class="badge">HTTP ${esc(h.status)}</span> ` : ''}<span class="hop-endpoint">${esc(h.n)}. ${esc(h.name)}</span>
<div class="hd"><b>Evidence:</b> CorrelationId <span class="mono">${esc(h.cid)}</span></div>
</div>`).join('\n') + '\n</details>';
  } else if (c.corr && /=/.test(c.corr)) {
    const calls = c.corr.split(/;\s*/).map(x => x.trim()).filter(Boolean).map(x => { const i = x.indexOf('='); return i > 0 ? [x.slice(0, i).trim(), x.slice(i + 1).trim()] : ['Call', x]; });
    hops = `<details class="hops"><summary>Hops (${calls.length})</summary>\n` + calls.map(([n, id], i) =>
      `<div class="hop"><span class="hop-endpoint">${i + 1}. ${esc(n)}</span>
<div class="hd"><b>Evidence:</b> CorrelationId <span class="mono">${esc(id)}</span></div>
</div>`).join('\n') + '\n</details>';
  }
  let panel = '';
  if (hasPanel) {
    const tr = c.traces.find(t => t.name === c.evName) || c.traces[c.traces.length - 1];
    const url = tr ? ctx.base + tr.url.replace(/^\//, '') : (c.endpoint || '');
    const method = (tr && tr.method) || c.method || 'POST';
    panel = `<div class="tc-reqres-panel">
<div class="rr-title">Request${c.evName ? ' (' + esc(c.evName) + ')' : ''}</div>
<div class="rr-line">${esc(method)} to ${esc(url)}</div>
${c.req != null ? `<div class="rr-label">BODY</div>\n<div class="rr-box rr-body-box"><pre>${esc(json(c.req))}</pre></div>` : '<div class="rr-note">Request body not captured.</div>'}
<div class="rr-note">${c.reqNote || 'Request headers were not stored in this report&#39;s source data (x-api-key is never recorded).'}</div>
<div class="rr-title" style="margin-top:18px;">Response</div>
<div class="rr-line">Status code ${esc(tr ? tr.status : c.http)}</div>
${c.resp != null ? `<div class="rr-label">BODY</div>\n<div class="rr-box rr-body-box"><pre>${esc(json(c.resp))}</pre></div>` : '<div class="rr-note">Response body not captured.</div>'}
</div>`;
  }
  const vtc = `<div class="view-tc-wrap"><details class="view-tc"><summary>View Test Case</summary><div class="view-tc-body"><div class="vtc-h">Preconditions</div><div class="vtc-p">${escBr(c.pre || '—')}</div><div class="vtc-h">Steps</div><ol class="vtc-steps">${(c.steps.length ? c.steps : ['—']).map(s => '<li>' + escBr(s) + '</li>').join('')}</ol><div class="vtc-h">Expected Result</div><div class="vtc-p">${escBr(c.exp || '—')}</div><div class="vtc-h">Actual Result</div><div class="vtc-p">${escBr(c.actual || '—')}</div></div></details></div>`;
  return `<details class="tc ${cls}" id="tc-${esc(c.id)}">
<summary class="tc-head"><span><span class="chev"></span><span class="mono">${esc(c.id)}</span> - ${esc(c.title)}</span><span class="badge ${cls}">${label}</span></summary>
<div class="row"><b>Endpoint Name:</b> ${esc(c.module || '')}${c.endpoint ? ` &middot; <span class="mono">${esc((c.method ? c.method + ' ' : '') + c.endpoint)}</span>` : ''}${c.funcCat ? ' &middot; ' + esc(c.funcCat) : ''}</div>
<div class="row"><b>Request:</b> ${escBr(c.data || 'Not recorded for this test case')}</div>
<div class="row"><b>Response:</b> ${c.http ? 'HTTP ' + esc(c.http) : 'No HTTP status recorded'}${c.exec ? ' &middot; ' + esc(c.exec) : ''}</div>
<div class="row"><b>Expected:</b> ${escBr(c.exp || '—')}</div>
<div class="row"><b>Actual:</b> ${escBr(c.actual || '—')}</div>
<div class="row${hasPanel ? ' tc-status-row' : ''}"><b>Status:</b> <span class="badge ${cls}">${label}</span>${hasPanel ? '<span class="tc-reqres-anchor"></span>' : ''}</div>
<details class="evidence"><summary>Evidence</summary><div class="ev-body">${ev.join('\n') || 'No evidence recorded.'}</div></details>
${hops}
${panel}
${vtc}
</details>`;
}

// ---------- timing ----------
function timing(cases) {
  const per = cases.map(c => {
    if (c.traces.length) { const s = Math.min(...c.traces.map(t => t.start)), e = Math.max(...c.traces.map(t => t.end)); return { c, start: s, end: e, exec: e - s, full: true }; }
    if (c.at) return { c, start: c.at, end: null, exec: null, full: false };
    return { c, start: null, end: null, exec: null, full: false };
  });
  const pts = per.flatMap(p => [p.start, p.end]).filter(x => x != null);
  const started = Math.min(...pts), ended = Math.max(...pts);
  const anyFull = per.some(p => p.full);
  // union of measured case intervals
  const iv = per.filter(p => p.full).map(p => [p.start, p.end, p.c.id]).sort((a, b) => a[0] - b[0]);
  const merged = []; for (const [s, e, id] of iv) { const L = merged[merged.length - 1]; if (L && s <= L[1]) { if (e > L[1]) { L[1] = e; L[3] = id; } } else merged.push([s, e, id, id]); }
  const execUnion = merged.reduce((a, m) => a + (m[1] - m[0]), 0);
  const execSum = iv.reduce((a, x) => a + (x[1] - x[0]), 0);
  return { per, started, ended, total: ended - started, anyFull, merged, execUnion, execSum };
}

// ---------- per-report assembly ----------
function header(h) {
  const h1 = strip((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
  const subHtml = (h.match(/<div class="sub"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
  const sub = strip(subHtml.replace(/<br\s*\/?>/g, ' · '));
  const supplier = (sub.match(/supplier (\w+)/i) || [])[1];
  const cred = (sub.match(/credentialsSelector (\w+)/i) || [])[1];
  const base = (sub.match(/https:\/\/[^\s]+?\.net\//) || [])[0];
  // keep links (e.g. parent User Story) from the original subtitle; drop only inline colour styling
  const subLinked = subHtml.replace(/<br\s*\/?>/g, ' &middot; ').replace(/ style="[^"]*"/g, '').replace(/<(?!\/?(a|code|b)\b)[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return { h1, sub, subLinked, supplier, cred, base };
}
const tilesText = h => { const m = [...h.matchAll(/<div class="(?:n|v)"[^>]*>([\s\S]*?)<\/div>\s*<div class="(?:l|k)">([\s\S]*?)<\/div>|<div class="k">([\s\S]*?)<\/div>\s*<div class="v"[^>]*>([\s\S]*?)<\/div>/g)];
  return m.map(x => x[1] != null ? `${strip(x[1])} ${strip(x[2])}` : `${strip(x[3])}: ${strip(x[4])}`); };

function render(rep) {
  const { file, kind } = rep; const h = fs.readFileSync(path.join(SRC, file), 'utf8');
  const hd = header(h); const ctx = { base: hd.base || '' };
  const secs = sections(h.replace(/<script[\s\S]*?<\/script>/g, ''));
  const used = new Set();
  let cases = [], findings = [], unknowns = [], notRepro = [], findingNotes = [], cleanupItems = [], cleanupIntro = '', cleanupLead = '', notesHtml = '', descExtra = [], coverageExtra = [];
  const oldHtmlTiles = tilesText((h.match(/<(?:div|section) class="tiles"[\s\S]*?<\/(?:div|section)>\s*(?:<div class="bar"|<section|<div class="legend")/) || [''])[0]);

  if (kind === 'master') {
    const D = loadEmbedded(path.join(SRC, file)).DATA;
    cases = D.cases.map(fromMaster);
    const evDir = { 'galileo_master_qa_report.html': 'evidence', 'amadeus_master_qa_report.html': 'evidence_amadeus', 'sabre_master_qa_report.html': 'evidence_sabre', 'sabre_atpco_master_qa_report.html': 'evidence_sabre_atpco' }[file];
    const mdFile = { 'galileo_master_qa_report.html': 'galileo_bugs_for_azure.md', 'amadeus_master_qa_report.html': 'amadeus_bugs_for_azure.md', 'sabre_master_qa_report.html': 'sabre_bugs_for_azure.md', 'sabre_atpco_master_qa_report.html': 'sabre_atpco_bugs_for_azure.md' }[file];
    const usM = (h.match(/edit\/(\d+)" target="_blank" rel="noopener">\1<\/a>/) || [])[1];
    for (const b of D.bugs) {
      const files = (b.evidenceFiles || []).map(f => { const p = `${evDir}/${b.id}/${f}`; return fs.existsSync(path.join(SRC, p)) ? `<a href="${esc(p)}" target="_blank">${esc(f)}</a>` : (missing.add(p), `${esc(f)} <span class="rr-note">(not found on disk)</span>`); });
      findings.push(`<div class="finding defect"><div class="kind">Defect &mdash; ${esc(b.id)}${b.adoId ? ` &middot; <a href="${esc(b.adoUrl)}" target="_blank" rel="noopener">ADO #${b.adoId}</a> (${esc(b.adoStatus || '')})` : ''}</div>
${esc(b.title)} <span class="mono">(${esc(b.endpoint)}; ${esc(b.cases.join(', '))})</span>
<div><b>Severity / Priority:</b> ${esc(b.sev)} &middot; Priority ${esc(b.pri)}${b.root ? ` &middot; root cause <code>${esc(b.root)}</code>` : ''}${usM ? ` &middot; child of User Story <a href="https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/${usM}" target="_blank" rel="noopener">${usM}</a>` : ''}</div>
<div><b>Expected value:</b> ${escBr(b.expected)}</div>
<div><b>Actual:</b> ${escBr(b.actual)}</div>
<div><b>Impact:</b> ${escBr(b.summary)} See <a href="${esc(mdFile)}">${esc(mdFile)}</a> for every bug report.</div>
<details class="evidence"><summary>Bug report (Azure DevOps template)</summary><div class="ev-body"><pre style="white-space:pre-wrap;margin:0">${esc(b.md)}</pre></div></details>
<details class="evidence"><summary>Attached evidence (${esc(evDir)}/${esc(b.id)}/) &middot; trace IDs</summary><div class="ev-body">${files.join(' &middot; ')}<br>${(b.traces || []).map(escBr).join('<br>')}${b.evidenceCall ? '<br>Evidence call: ' + esc(b.evidenceCall) : ''}</div></details>
</div>`);
    }
    for (const s of secs) { // .panel sections are not <section>; handle below
    }
    const merge = (h.match(/<h2>Merge &amp; de-duplication<\/h2>([\s\S]*?)<\/div>\s*<div class="panel">/) || [])[1] || '';
    coverageExtra.push(merge.replace(/<\/tr>/g, '; ').replace(/<\/t[dh]>\s*<t[dh]>/g, ': ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ;/g, ';').trim());
    const safety = (h.match(/<h2>Run safety log<\/h2>\s*<ul>([\s\S]*?)<\/ul>/) || [])[1] || '';
    cleanupItems = [...safety.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => restyle(m[1]));
    cleanupLead = `Run safety log (${cleanupItems.length} entries)`;
    descExtra.push(strip((h.match(/<div class="legend">([\s\S]*?)<\/div>/) || [])[1]));
  } else if (kind === 'galav') {
    const C = loadEmbedded(path.join(SRC, file)).CASES;
    const csv = Object.fromEntries(parseCSV(fs.readFileSync(path.join(SRC, rep.csv), 'utf8')).map(r => [r.Test_Case_ID, r]));
    cases = C.map(c => fromGalAv(c, csv[c.id]));
    const kd = (h.match(/<h2>Key defects<\/h2>\s*<ol>([\s\S]*?)<\/ol>/) || [])[1] || '';
    for (const m of kd.matchAll(/<li><a [^>]*data-jump="([^"]+)"[^>]*>[^<]*<\/a>\s*–\s*([\s\S]*?)<\/li>/g))
      findings.push(`<div class="finding defect"><div class="kind">Defect</div>\n${esc(strip(m[2]))} <span class="mono">(<a href="#tc-${esc(m[1])}">${esc(m[1])}</a>)</span>\n</div>`);
    descExtra.push(strip((h.match(/<div class="legend">([\s\S]*?)<\/div>/) || [])[1]));
    descExtra.push(strip((h.match(/<footer>([\s\S]*?)<\/footer>/) || [])[1]));
  } else { // retest
    const rows = parseCSV(fs.readFileSync(path.join(SRC, rep.csv), 'utf8'));
    const notInScope = rows.filter(r => /^not in scope$/i.test(r.Scenario_Type));
    cases = rows.filter(r => !/^not in scope$/i.test(r.Scenario_Type)).map(fromCSV);
    const byBug = {}; for (const c of cases) { const m = (c.id.match(/-(\d{5})$/) || [])[1]; if (m && /retest/i.test(c.typeRaw)) byBug[m] = c; }
    const byId = Object.fromEntries(cases.map(c => [c.id, c]));
    const bugExtras = {};
    for (const s of secs) {
      const t = s.title;
      if (/^Retested/i.test(t)) { used.add(s);
        for (const r of rowsOf(s.html)) {
          const v = (r.attrs.match(/data-v="([^"]*)"/) || [])[1], st = (r.attrs.match(/data-s="([^"]*)"/) || [])[1];
          const [cBug, cTitle, cBefore, cRet, cAfter, cObs] = r.cells; const num = (cBug.match(/#(\d+)/) || [])[1];
          const det = (cObs.match(/<details>([\s\S]*?)<\/details>/) || [])[1] || '';
          const narrative = cObs.replace(/<details>[\s\S]*?<\/details>/, '');
          const evInner = det.replace(/<summary>[\s\S]*?<\/summary>/, '');
          const tc = byBug[num]; const tcRef = tc ? ` <span class="mono">(<a href="#tc-${esc(tc.id)}">${esc(tc.id)}</a>)</span>` : '';
          const stateLine = `ADO state ${strip(cBefore)} &rarr; ${strip(cAfter)} &middot; retest verdict: ${strip(cRet)}`;
          bugExtras[num] = bugExtras[num] || [];
          const block = (cls, kindLbl) => `<div class="finding ${cls}"><div class="kind">${kindLbl}</div>\n${restyle(cBug)} ${restyle(cTitle)}${tcRef}\n<div><b>Status:</b> ${stateLine}</div>\n<div>${restyle(narrative)}</div>\n<details class="evidence"><summary>Expected &middot; correlation IDs &middot; evidence</summary><div class="ev-body">${restyle(evInner)}</div></details>\n<!--EXTRA-${num}-->\n</div>`;
          if (v === 'FIXED') notRepro.push({ num, html: block('unknown_resolution', `Verified fixed &mdash; #${num}`).replace('<div class="finding unknown_resolution">', '<div class="finding" style="border:1px solid var(--good);background:var(--good-wash)">') });
          else if (v === 'REPRODUCES') findings.push({ num, html: block('defect', `Defect &mdash; #${num} still reproduces (retest of a tracked bug, not new)`) });
          else unknowns.push({ num, html: block('unknown_resolution', `Unknown-resolution &mdash; #${num} (${esc(strip(cRet))})`) });
          if (tc) { // card gets the screenshot / attached files + the numbered call list
            const media = (evInner.match(/<a href="evidence[\s\S]*?<\/a>/g) || []).join(' ');
            const attached = (evInner.match(/<div class="sm">(?:Attached|<a href)[\s\S]*?<\/div>/) || [''])[0];
            tc.extraEvidence = `<div><b>ADO work item:</b> ${restyle(cBug)} &middot; ${stateLine}</div>${restyle(attached)}${attached.includes(media) ? '' : restyle(media)}`;
            tc.callList = [...evInner.matchAll(/(\d+)\.\s+([^<]*?)\s*<code>([^<]+)<\/code>/g)].map(m => { const mm = m[2].trim().match(/^(.*?)\s+(\d{3})$/); return { n: m[1], name: mm ? mm[1] : m[2].trim(), status: mm ? mm[2] : '', cid: m[3] }; });
          }
        }
      } else if (/^#(\d+)/.test(t)) { used.add(s); const num = t.match(/^#(\d+)/)[1]; (bugExtras[num] = bugExtras[num] || []).push(`<details class="evidence"><summary>${esc(t)}</summary><div class="ev-body">${restyle(s.html)}</div></details>`); }
      else if (/^Not in scope/i.test(t)) { used.add(s); findingNotes.push(`<p class="empty" style="margin-top:10px;">${esc(t)} (${notInScope.length} bugs, not retested): see the table below.</p><details class="evidence"><summary>${esc(t)}</summary><div class="ev-body">${restyle(s.html)}</div></details>`); }
      else if (/bookingCode/i.test(t)) { used.add(s);
        const head = headOf(s.html); const intro = restyle((s.html.match(/<p class="sm">[\s\S]*?<\/p>/) || [''])[0]); let unmatched = [];
        for (const r of rowsOf(s.html)) { const id = strip(r.cells[0]); const tc = byId[id];
          const tbl = `<div class="ev-scroll"><table class="ev-table"><thead><tr>${head.map(x => '<th>' + esc(x) + '</th>').join('')}</tr></thead><tbody><tr>${r.cells.map(x => '<td>' + restyle(x) + '</td>').join('')}</tr></tbody></table></div>`;
          if (tc) tc.extraEvidence = (tc.extraEvidence || '') + `<div><b>${esc(t)}:</b></div>${tbl}${intro}`; else unmatched.push(r); }
        if (unmatched.length) findingNotes.push(`<details class="evidence"><summary>${esc(t)} (rows without a matching test case)</summary><div class="ev-body">${restyle(s.html)}</div></details>`);
      }
      else if (/^New in-scope/i.test(t)) { used.add(s);
        for (const r of rowsOf(s.html)) { const [cId, cFind, cSev, cState] = r.cells;
          findings.push({ num: (cId.match(/#(\d+)/) || [])[1], html: `<div class="finding defect"><div class="kind">Defect &mdash; new in this run</div>\n${restyle(cId)} ${restyle(cFind)}\n<div><b>Severity:</b> ${restyle(cSev || '')} &middot; <b>ADO state:</b> ${restyle(cState || '')}</div>\n</div>` }); }
        const extra = s.html.replace(/<table[\s\S]*?<\/table>/g, '').replace(/<div class="scroll">\s*<\/div>/g, '').trim(); if (strip(extra)) findingNotes.push(`<p class="empty" style="margin-top:10px;">${restyle(extra)}</p>`);
      }
      else if (/^Regression/i.test(t)) { used.add(s);
        const ids = rowsOf(s.html).map(r => strip(r.cells[0])); const miss = ids.filter(i => !byId[i]); if (miss.length) throw new Error(file + ': regression rows missing from CSV: ' + miss.slice(0, 5));
        descExtra.push(`${t}: ` + strip(s.html.replace(/<table[\s\S]*?<\/table>/g, '').replace(/<div class="bar"[\s\S]*?<\/div>/g, '').replace(/<\/div><div class="l">/g, ' ').replace(/<div class="tile[^"]*">/g, ' · ')));
      }
      else if (/^Hold/i.test(t)) { used.add(s);
        cleanupIntro = restyle((s.html.match(/<p class="sm">[\s\S]*?<\/p>/) || [''])[0].replace(/<p class="sm">|<\/p>/g, ''));
        const head = headOf(s.html); const rs = rowsOf(s.html);
        cleanupItems = rs.map(r => r.cells.map((x, i) => `${esc(head[i] || '')}: ${restyle(x)}`).join(' &mdash; '));
        const live = rs.filter(r => !/pill ok/.test(r.cells.join(''))).length;
        cleanupLead = `${esc(t)} &mdash; live artifacts left behind this run (${live}) of ${rs.length} PNR(s) listed`;
        const rest = s.html.replace(/<p class="sm">[\s\S]*?<\/p>/, '').replace(/<table[\s\S]*?<\/table>/g, '').trim(); if (strip(rest)) cleanupIntro += ' ' + restyle(rest);
      }
      else if (/^Notes/i.test(t)) { used.add(s); notesHtml = restyle(s.html); }
    }
    findingNotes.unshift(`<p class="empty" style="margin:10px 0 0;">Source sections of the original report: ${secs.map(s => esc(s.title)).join(' &middot; ')}</p>`);
    const left = secs.filter(s => !used.has(s)); if (left.length) throw new Error(file + ': unmapped sections: ' + left.map(s => s.title).join(' | '));
    const attach = o => o.html.replace(`<!--EXTRA-${o.num}-->`, (bugExtras[o.num] || []).join('\n'));
    findings = findings.map(attach); unknowns = unknowns.map(attach); notRepro = notRepro.map(attach);
    for (const [num, ex] of Object.entries(bugExtras)) if (ex.length && ![...findings, ...unknowns, ...notRepro].some(x => x.includes(`#${num}`))) findingNotes.push(ex.join('\n'));
    coverageExtra.push(`${rows.length} rows in ${rep.csv}: ${cases.filter(c => /retest/i.test(c.typeRaw)).length} bug retests, ${cases.filter(c => /^data consistency$/i.test(c.typeRaw)).length} bookingCode consistency chains, ${cases.filter(c => !/retest|^data consistency$/i.test(c.typeRaw)).length} regression / defect-reproduction cases, ${notInScope.length} bugs not in scope (listed under Findings)`);
  }

  // ---------- main page ----------
  const T = timing(cases); const total = cases.length;
  const cnt = Object.fromEntries(ST_ORDER.map(s => [s[0], cases.filter(c => ST[c.statusRaw] === s[0]).length]));
  const slug = file.replace(/\.html$/, ''); const tbFile = slug + '_TimeBreakdown.html';
  const catsPresent = CATS.filter(([slugC]) => cases.some(c => catOf(c.typeRaw) === slugC));
  const passPct = Math.round(cnt.PASS / total * 100);
  let acc = 0; const stops = ST_ORDER.filter(s => cnt[s[0]] > 0).map(s => { const a = acc; acc += cnt[s[0]] / total * 100; return `var(--${s[4]}) ${+a.toFixed(4)}% ${+acc.toFixed(4)}%`; });
  const meta = `<div class="meta-card dashboard-card">
<div class="fields">
<div class="field"><span class="k">Scope</span><span class="v">${esc(hd.h1)}</span></div>
<div class="field-row">
<div class="field"><span class="k">Coverage</span><span class="v">${total} test cases${coverageExtra.filter(Boolean).length ? ' &mdash; ' + coverageExtra.filter(Boolean).map(esc).join(' &middot; ') : ''}</span></div>
<div class="field"><span class="k">Description</span><span class="v">${hd.subLinked}${oldHtmlTiles.length ? ' &middot; Original summary: ' + oldHtmlTiles.map(esc).join('; ') : ''}${descExtra.filter(Boolean).map(x => ' &middot; ' + esc(x)).join('')}</span></div>
</div>
</div>
<div class="fields run-meta">
<div class="field-row">
<div class="field"><span class="k">Supplier</span><span class="v">${esc(hd.supplier || '')}</span></div>
<div class="field"><span class="k">Credentials Selector</span><span class="v">${esc(hd.cred || '')}</span></div>
<div class="field"><span class="k">Environment</span><span class="v">staging (Common Interface) &middot; ${esc(hd.base || '')}</span></div>
<div class="field"><span class="k">Project Type</span><span class="v">API</span></div>
</div>
<div class="field"><span class="k">Started</span><span class="v">${fmtUTC(T.started)}</span></div>
<div class="field"><span class="k">Ended</span><span class="v">${fmtUTC(T.ended)}</span></div>
<div class="field"><span class="k">Status</span><span class="v">COMPLETE</span></div>
</div>
</div>`;
  const summary = `<h2 class="section-num">1. Executive Summary</h2>
<div class="summary-layout">
<div class="donut-block">
<div class="donut" style="background:conic-gradient(${stops.join(', ')})">
<div class="donut-hole"><div class="donut-pct">${passPct}%</div><div class="donut-sub">pass rate</div></div>
</div>
<div class="donut-legend">
${ST_ORDER.map(s => `<div class="litem"><span class="swatch ${s[1]}"></span>${s[2]} <span class="lcount">${cnt[s[0]]} / ${total}</span></div>`).join('\n')}
</div>
</div>
<div class="stats-block">
<div class="scard scard-total dashboard-card"><div class="val">${total}</div><div class="lbl">Total Executed Test Cases</div></div>
<div class="summary-cards">
${ST_ORDER.map(s => `<div class="scard dashboard-card"><div class="val ${s[1]}">${cnt[s[0]]}</div><div class="lbl">${s[2]}</div></div>`).join('\n')}
</div>
<div class="scard scard-total dashboard-card"><div class="val">${dur(T.total)}</div><div class="lbl">Execution Duration</div><a class="time-breakdown-link" href="./${esc(tbFile)}">View Time Breakdown</a></div>
</div>
</div>`;
  const cards = catsPresent.map(([slugC, name, icon]) => { const cc = cases.filter(c => catOf(c.typeRaw) === slugC); const n = k => cc.filter(c => ST[c.statusRaw] === k).length;
    return `<details class="tc-category" data-cat="${slugC}" open>
<summary><span class="cat-icon">${icon}</span><span class="cat-name">${name}</span><span class="cat-counts"><span class="cc pass">${n('PASS')} passed</span><span class="cc fail">${n('FAIL')} failed</span>${n('BLOCKED') ? `<span class="cc blocked">${n('BLOCKED')} blocked</span>` : ''}${n('EDGE') ? `<span class="cc edge">${n('EDGE')} edge case</span>` : ''}${n('NE') ? `<span class="cc ne">${n('NE')} not executed</span>` : ''}</span><span class="cat-chev"></span></summary>
<div class="tc-category-body">
<div class="tc-cat-actions"><button type="button" class="tc-cat-expand">Expand all</button><button type="button" class="tc-cat-collapse">Collapse all</button></div>
${cc.map(c => card(c, ctx)).join('\n')}
</div>
</details>`; }).join('\n');
  const findingsAll = findings.map(f => typeof f === 'string' ? f : f).concat(unknowns);
  const main = MAIN_HEAD + `<div class="header"><div class="header-main">
<h1>QA Execution Report</h1>
</div></div>

${meta}

${summary}

<div class="tc-actions">
<button type="button" id="tcExpandAll">Expand all</button>
<button type="button" id="tcCollapseAll">Collapse all</button>
</div>

<details class="section-collapse tc-section" open>
<summary>Test case results</summary>
<div class="tc-toolbar dashboard-card">
<input type="search" id="tcSearch" placeholder="Search by ID, title, endpoint, PNR...">
<select id="tcStatusFilter">
<option value="">All statuses</option>
${ST_ORDER.filter(s => cnt[s[0]] > 0).map(s => `<option value="${s[0]}">${ST_LABEL[s[0]]}</option>`).join('\n')}
</select>
<select id="tcCategoryFilter">
<option value="">All categories</option>
${catsPresent.map(([s, n]) => `<option value="${s}">${n}</option>`).join('\n')}
</select>
<button type="button" id="tcResetFilters">Reset</button>
<span id="tcCount" class="tc-count"></span>
</div>
<div id="tcNoResults" class="tc-no-results js-hidden">No test cases match your search. Try a different keyword, or clear the search/filters above.</div>
${cards}
</details>

<details class="section-collapse" open>
<summary class="section-summary-flex">Findings<span class="section-count-badges"><span class="section-count-badge"><span class="scb-val serious">${findings.length}</span><span class="scb-lbl">Defects</span></span><span class="section-count-badge"><span class="scb-val accent">${unknowns.length}</span><span class="scb-lbl">Unknown-resolution</span></span></span></summary>
${findingsAll.length ? findingsAll.join('\n') : '<p class="empty">No findings logged for this run.</p>'}
${findingNotes.join('\n')}
</details>
${notRepro.length ? `
<details class="section-collapse" open>
<summary>Not reproduced</summary>
<p style="font-size:13px; color:var(--ink-2); margin:0 0 8px;">${notRepro.length} previously tracked bug(s) retested in this run did not reproduce (verified fixed):</p>
${notRepro.join('\n')}
</details>` : ''}

<details class="section-collapse" open>
<summary class="section-summary-flex">Proposed SPEC.md updates<span class="section-count-badge"><span class="scb-val">0</span><span class="scb-lbl">Proposed Updates</span></span></summary>
<p class="empty">No SPEC.md updates proposed this run.</p>
</details>

<details class="section-collapse" open>
<summary>Cleanup / follow-up</summary>
${cleanupItems.length ? `<div class="cleanup"><b>${cleanupLead}:</b>${cleanupIntro ? `<div style="font-size:13px;margin-top:4px">${cleanupIntro}</div>` : ''}<ul>
${cleanupItems.map(x => '<li>' + x + '</li>').join('\n')}
</ul></div>` : '<p class="empty">Nothing left needing cleanup.</p>'}
${notesHtml ? `<div class="cleanup" style="margin-top:10px;background:var(--accent-wash);border-color:var(--accent)"><b>Notes:</b>${notesHtml}</div>` : ''}
</details>` + MAIN_TAIL;
  fs.writeFileSync(path.join(OUT, file), main);

  // ---------- time breakdown page ----------
  const execKnown = T.anyFull;
  const overhead = T.total - T.execUnion;
  const card5 = (cls, val, p, lbl, v) => `<div class="tb-cat-card ${cls} dashboard-card"><div class="val">${val}</div><div class="pct">${p}</div><div class="lbl"><span class="swatch" style="background:var(--time-${v})"></span>${lbl}</div></div>`;
  const bar = (lbl, v, val, p, w) => `<div class="tb-bar-row"><div class="tb-bar-label"><span class="swatch" style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--time-${v})"></span>${lbl}</div><div class="tb-bar-track"><div class="tb-bar-fill" style="width:${w};background:var(--time-${v})"></div></div><div class="tb-bar-value">${val} &middot; ${p}</div></div>`;
  const E = execKnown ? [dur(T.execUnion), pct(T.execUnion, T.total)] : ['Not recorded', '&mdash;'];
  const O = execKnown ? [dur(overhead), pct(overhead, T.total)] : ['Not recorded', '&mdash;'];
  const partialN = T.per.filter(p => !p.full).length;
  const reconcile = execKnown
    ? `<div class="tb-reconcile">Accounted Time: <b>${dur(T.execUnion + overhead)}</b> &nbsp;=&nbsp; Total Duration: <b>${dur(T.total)}</b> &nbsp;&#10003;<br><span style="font-size:12px;color:var(--ink-muted)">Waiting, Claude / AI and Reporting were not logged for this run, so they show 0s and all time outside recorded API calls is Other / Overhead. Call windows are taken as [at &minus; ms, at] (at = response received).${partialN ? ` ${partialN} test case(s) have no recorded API-call timing (Timing: Partial / not recorded).` : ''}</span></div>`
    : `<div class="tb-warning"><div class="w-title">&#9888; Accounted time does not match Total Duration</div>This run's data records only each test case's execution timestamp (<code>Executed_At_UTC</code>), not how long each case or API call took. Test Case Execution and Other / Overhead therefore cannot be separated, and Waiting, Claude / AI and Reporting were not logged (0s). Total Duration (${dur(T.total)}) runs from the first to the last recorded test-case timestamp, so it excludes the duration of the last test case itself.</div>`;
  const ohRows = []; if (execKnown) {
    const evts = [{ t: T.started, lbl: 'Run start (first recorded call)' }]; const segs = [];
    let cur = T.started, prevLbl = 'run start';
    for (const m of T.merged) { if (m[0] > cur) segs.push({ s: cur, e: m[0], before: prevLbl, after: `${m[2]} first recorded call, started ${hms(m[0])}` }); cur = Math.max(cur, m[1]); prevLbl = `${m[3]} last recorded call, ended ${hms(m[1])}`; }
    if (T.ended > cur) segs.push({ s: cur, e: T.ended, before: prevLbl, after: 'Execution completed (last recorded timestamp)' });
    const big = segs.filter(g => g.e - g.s >= 2000), small = segs.filter(g => g.e - g.s < 2000);
    const sumAll = segs.reduce((a, g) => a + g.e - g.s, 0);
    const detail = d => esc(JSON.stringify(d));
    for (const g of big) { const d = g.e - g.s; const title = `Between ${g.before.split(' ')[0]} and ${g.after.split(' ')[0]}`;
      ohRows.push(`<div class="tb-oh-row tb-oh-click" role="button" tabindex="0" data-detail="${detail({ title, start: fmtUTC(g.s), end: fmtUTC(g.e), duration: dur(d), share: pct(d, T.total) + ' of total', before: g.before, after: g.after, steps: ['No API call was recorded in this window.'], note: 'Derived from the recorded API-call timestamps: the time in this window is not covered by any recorded call. The source data has no log of what happened here (for example request pacing, local processing or reporting), so no steps are listed.' })}"><span class="oh-label">${esc(title)}</span><span class="oh-val">${dur(d)}</span><span class="oh-more">Details &rsaquo;</span></div>`); }
    if (small.length) { const d = small.reduce((a, g) => a + g.e - g.s, 0); const title = `Short gaps between recorded calls (${small.length} gaps under 2 seconds)`;
      ohRows.push(`<div class="tb-oh-row tb-oh-click" role="button" tabindex="0" data-detail="${detail({ title, start: fmtUTC(small[0].s), end: fmtUTC(small[small.length - 1].e), duration: dur(d), share: pct(d, T.total) + ' of total', before: 'the recorded API calls', after: 'the recorded API calls', steps: ['Short pauses between one recorded call ending and the next one starting.'], note: `Sum of ${small.length} short gaps.` })}"><span class="oh-label">${esc(title)}</span><span class="oh-val">${dur(d)}</span><span class="oh-more">Details &rsaquo;</span></div>`); }
    if (Math.abs(sumAll - overhead) > 1) throw new Error(file + ': overhead rows do not sum to the Overhead card');
  }
  const rowsTb = T.per.map((p, i) => { const c = p.c; const cls = ST[c.statusRaw];
    const tag = p.full ? '' : p.start ? '<span class="timing-partial">Timing: Partial</span>' : '<span class="timing-partial">Timing: not recorded</span>';
    const ex = p.full ? Math.round(p.exec / 1000) : 0;
    return `<tr data-tcid="${esc(c.id)}" data-title="${esc(c.title)}" data-status="${cls}" data-cat="${catOf(c.typeRaw)}">
<td data-sort-v="${i + 1}">${i + 1}</td>
<td>${esc(c.id)}</td>
<td>${esc(c.title)}${tag}</td>
<td><span class="badge ${cls}">${ST_LABEL[cls]}</span></td>
<td data-sort-v="${p.start || 0}">${p.start ? hms(p.start) : '&mdash;'}</td>
<td data-sort-v="${p.end || 0}">${p.end ? hms(p.end) : '&mdash;'}</td>
<td class="num" data-sort-v="${ex}">${p.full ? dur(p.exec) : '&mdash;'}</td>
<td class="num" data-sort-v="0">0s</td>
<td class="num" data-sort-v="0">0s</td>
<td class="num" data-sort-v="0">0s</td>
<td class="num" data-sort-v="${ex}">${p.full ? dur(p.exec) : '&mdash;'}</td>
</tr>`; }).join('\n');
  const timeline = T.per.filter(p => p.start).sort((a, b) => a.start - b.start).map(p => `<div class="tb-tl-row"><div class="tb-tl-time">${hms(p.start)}</div><div class="tb-tl-label">${esc(p.c.id)} started</div></div>`).join('\n') + `\n<div class="tb-tl-row"><div class="tb-tl-time">${hms(T.ended)}</div><div class="tb-tl-label">Execution completed</div></div>`;
  const tb = TB_HEAD + `<a class="tb-back" href="./${esc(file)}">&larr; Back to QA Execution Report</a>

<div class="header">
<h1>Execution Time Breakdown</h1>
</div>

<div class="meta-card dashboard-card">
<div class="field-row">
<div class="field"><span class="k">Total Duration</span><span class="v">${dur(T.total)}</span></div>
<div class="field"><span class="k">Execution Start</span><span class="v">${fmtUTC(T.started)}</span></div>
<div class="field"><span class="k">Execution End</span><span class="v">${fmtUTC(T.ended)}</span></div>
</div>
</div>

<h2 class="section-num">1. Time Breakdown</h2>
<div class="tb-cat-cards">
${card5('exec', E[0], E[1], 'Test Case Execution', 'exec')}
${card5('wait', '0s', '0.0%', 'Waiting', 'wait')}
${card5('claude', '0s', '0.0%', 'Claude / AI Processing', 'claude')}
${card5('report', '0s', '0.0%', 'Reporting', 'report')}
${card5('overhead', O[0], O[1], 'Other / Overhead', 'overhead')}
</div>

<div class="dashboard-card">
<div class="tb-bars">
${bar('Test Case Execution', 'exec', E[0], E[1], execKnown ? pct(T.execUnion, T.total) : '0%')}
${bar('Waiting', 'wait', '0s', '0.0%', '0.0%')}
${bar('Claude / AI Processing', 'claude', '0s', '0.0%', '0.0%')}
${bar('Reporting', 'report', '0s', '0.0%', '0.0%')}
${bar('Other / Overhead', 'overhead', O[0], O[1], execKnown ? pct(overhead, T.total) : '0%')}
</div>

${reconcile}
</div>

<div class="tc-actions">
<button type="button" id="tbExpandAll">Expand all</button>
<button type="button" id="tbCollapseAll">Collapse all</button>
</div>
<details class="tb-sec" open><summary>2. Execution Phases</summary>
<div class="dashboard-card tb-table-wrap">
<div class="empty">No execution phases were recorded for this run (the source data has ${execKnown ? 'per-call timestamps' : 'per-test-case timestamps'} only).</div>
</div>

</details>
<details class="tb-sec" open><summary>3. Claude / AI Operations</summary>
<div class="dashboard-card tb-table-wrap">
<div class="empty">No AI operations recorded for this run.</div>
</div>

</details>
<details class="tb-sec" open><summary>4. Test Case Time</summary>
<div class="tc-toolbar dashboard-card">
<input type="search" id="tcbSearch" placeholder="Search test case ID or title...">
<select id="tcbStatusFilter">
<option value="">All statuses</option>
${ST_ORDER.filter(s => cnt[s[0]] > 0).map(s => `<option value="${s[0]}">${s[2]}</option>`).join('\n')}
</select>
<select id="tcbCategoryFilter">
<option value="">All categories</option>
${catsPresent.map(([s, n]) => `<option value="${s}">${n}</option>`).join('\n')}
</select>
<button type="button" id="tcbReset">Reset</button>
<span class="tc-count" id="tcbCount">${total} / ${total} shown</span>
</div>
<div class="tb-no-results js-hidden" id="tcbNoResults">No test cases match the current search/filter.</div>
<div class="dashboard-card tb-table-wrap">
<table class="tcb-table" id="tcbTable">
<thead><tr>
<th data-sort="idx" data-type="num">#</th>
<th data-sort="tcid" data-type="text">Test Case ID</th>
<th data-sort="title" data-type="text">Test Case</th>
<th data-sort="status" data-type="text">Status</th>
<th data-sort="start" data-type="num">Start</th>
<th data-sort="end" data-type="num">End</th>
<th data-sort="exec" data-type="num" class="num">Execution</th>
<th data-sort="wait" data-type="num" class="num">Waiting</th>
<th data-sort="claude" data-type="num" class="num">Claude</th>
<th data-sort="report" data-type="num" class="num">Reporting</th>
<th data-sort="total" data-type="num" class="num">Total</th>
</tr></thead>
<tbody>
${rowsTb}
</tbody>
</table>
</div>
<div class="tb-reconcile">${execKnown ? `Execution column: rows sum to ${dur(T.execSum)}, minus ${dur(T.execSum - T.execUnion)} of overlap (test cases that share recorded calls or whose call windows overlap), = ${dur(T.execUnion)} Test Case Execution (section 1). Reporting column: not logged for this run (0s).` : `Start = each test case's recorded execution timestamp (Executed_At_UTC). End and durations were not recorded for this run, so every row is marked Timing: Partial. Reporting column: not logged for this run (0s).`}</div>

</details>
<details class="tb-sec" open><summary>5. Timeline</summary>
<div class="dashboard-card">
<div class="tb-timeline">
${timeline}
</div>
</div>

</details>
<details class="tb-sec" open><summary>6. Other / Overhead</summary>
<div class="dashboard-card">
<div class="tb-overhead-box">
${execKnown ? `<div class="oh-title">What's in Other / Overhead (${dur(overhead)}) &mdash; click a row for details</div>
<div class="tb-oh-rows">
${ohRows.join('\n')}
</div>` : '<div class="empty">Not computable: per-test-case and per-call durations were not recorded for this run, so overhead cannot be separated from execution time.</div>'}
</div>
</div>

</details>
` + TB_TAIL;
  fs.writeFileSync(path.join(OUT, tbFile), tb);
  return { file, total, cnt, started: fmtUTC(T.started), ended: fmtUTC(T.ended), duration: dur(T.total), exec: execKnown ? dur(T.execUnion) : 'n/a', ohRows: ohRows.length, findings: findings.length, unknowns: unknowns.length, notRepro: notRepro.length, cats: catsPresent.length, mb: (fs.statSync(path.join(OUT, file)).size / 1048576).toFixed(2) };
}

const REPORTS = [
  { file: 'amadeus_master_qa_report.html', kind: 'master' }, { file: 'galileo_master_qa_report.html', kind: 'master' },
  { file: 'sabre_master_qa_report.html', kind: 'master' }, { file: 'sabre_atpco_master_qa_report.html', kind: 'master' },
  { file: 'galileo_availability_qa_report.html', kind: 'galav', csv: 'galileo_availability_deep_test_cases.csv' },
  { file: 'amadeus_retest_and_regression_report.html', kind: 'retest', csv: 'amadeus_retest_master_cases.csv' },
  { file: 'galileo_retest_and_regression_report.html', kind: 'retest', csv: 'galileo_retest_master_cases.csv' },
  { file: 'sabre_atpco_retest_and_regression_report.html', kind: 'retest', csv: 'sabre_atpco_retest_master_cases.csv' },
  { file: 'sabre_ndc_retest_and_regression_report.html', kind: 'retest', csv: 'sabre_ndc_retest_master_cases.csv' },
  { file: 'amadeus_retest_round2_report.html', kind: 'retest', csv: 'amadeus_retest_round2_cases.csv' },
  { file: 'galileo_retest_round2_report.html', kind: 'retest', csv: 'galileo_retest_round2_cases.csv' },
  { file: 'sabre_atpco_retest_round2_report.html', kind: 'retest', csv: 'sabre_atpco_retest_round2_cases.csv' },
  { file: 'sabre_ndc_retest_round2_report.html', kind: 'retest', csv: 'sabre_ndc_retest_round2_cases.csv' },
];
for (const r of REPORTS) { const res = render(r); console.log(JSON.stringify(res)); }
if (missing.size) console.log('Files referenced but missing on disk:', [...missing].join(', '));
