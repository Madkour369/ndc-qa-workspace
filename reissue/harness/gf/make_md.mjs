// Markdown edition of the Gulf Air ne6 Reissue QA report: reissue/reports/GulfAir_Reissue_QA_Report.md (same data model as make_report.js).
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const OUT = 'C:/Users/Sheen/Desktop/Availability/reissue/reports/GulfAir_Reissue_QA_Report.md';
const esc = s => String(s ?? ''); const D = require('./report_data_gf.js')(DIR, esc, esc);
const pad = n => String(n).padStart(2, '0');
const fmt = ms => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`; };
const dur = ms => { let s = Math.round(ms / 1000); const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60; return `${h}h ${m}m ${s}s`; };
const cell = s => esc(s).replace(/\|/g, '/').replace(/\r?\n/g, ' ');
const P = D.timingModel; const BUGS = JSON.parse(fs.existsSync(path.join(DIR, '_gf_bugs.json')) ? fs.readFileSync(path.join(DIR, '_gf_bugs.json'), 'utf8') : '{"bugs":[]}');
const R = D.cases.filter(c => c.rel).map(c => ({ ...JSON.parse(fs.readFileSync(path.join(DIR, c.rel, '_result.json'), 'utf8')), rel: c.rel, id: c.id }));
const NE = D.cases.filter(c => !c.rel);
const checks = R.flatMap(r => r.checks.map(k => ({ ...k, case: r.id })));
const eps = [...new Set(checks.map(k => k.endpoint))], cats = [...new Set(checks.map(k => k.category))];
const pfb = ks => `${ks.filter(k => k.verdict === 'PASS').length}/${ks.filter(k => k.verdict === 'FAIL').length}/${ks.filter(k => k.verdict === 'BLOCKED').length}`;
const L = [];
L.push(`# Gulf Air – Reissue / Exchange QA Report (ne6, 2026-12-14)`, '');
L.push(`- **Environment:** ne6 Container App \`${D.hd.base}\` · API v2 · supplier \`GulfAir\` (TPConnects) · credentialsSelector UAE (AED); KSA (SAR) and EGY also exercised`);
L.push(`- **Coverage source:** ADO User Story #66441 — note: it is **"Implement Oman Air Reissue"** (Pending), not a Gulf Air story. Its ${D.coverage.total} CSV test cases, ${D.coverage.adoTotal} ADO test cases and 27 Oman Air child bugs were applied to Gulf Air.`);
L.push(`- **Start Time:** ${fmt(P.passes.all.start)} · **End Time:** ${fmt(P.passes.all.end)} · **Total Execution Duration:** ${dur(P.passes.all.end - P.passes.all.start)} (first to last test API call, three passes; active execution ${dur(P.passes.all.active)})`);
L.push(`- **Session Start:** ${fmt(P.runStart)} · **Session End:** ${fmt(P.runEnd)} · **Session Duration:** ${dur(P.runEnd - P.runStart)}`, `- **${D.timingNote}**`);
L.push(`- **Result:** ${D.descExtra.slice(1).join('; ').replace(/^Result: /, '')}`, `- ${D.coverageExtra.join('; ')}`, '');
L.push('## Execution timing summary', '', '| Measure | Start (UTC) | End (UTC) | Duration | Active (cases calling the API) |', '|---|---|---|---|---|', ...P.summary.map(x => { const b = v => x.strong ? `**${v}**` : v; return `| ${b(cell(x.m))} | ${x.s ? b(fmt(x.s).slice(11, 19)) : '–'} | ${x.e ? b(fmt(x.e).slice(11, 19)) : '–'} | ${b(dur(x.d))} | ${x.a != null ? dur(x.a) : '–'} |`; }), '', 'Pass windows use the same per-call timestamps as the HTML header. The phase rows below come from the runner timing events and include each case\'s setup and cleanup.', '');
L.push('## Phase breakdown', '', '| Phase | Start (UTC) | End (UTC) | Duration | What happened |', '|---|---|---|---|---|', ...P.phases.map(p => `| ${p.name} | ${fmt(p.start).slice(11, 19)} | ${fmt(p.end).slice(11, 19)} | ${dur(p.ms)} | ${cell(p.what)} |`), '');
L.push('## Endpoint latency', '', `From \`_run_calls.jsonl\` + \`_tc_calls_w*.jsonl\` (${P.latN} calls across all three passes, cleanup included; p95 nearest-rank).`, '', '| Endpoint | Calls | Errors | min ms | avg ms | p95 ms | max ms |', '|---|---|---|---|---|---|---|', ...P.lat.map(l => `| ${l.ep} | ${l.n} | ${l.err} | ${l.min} | ${l.avg} | ${l.p95} | ${l.max} |`), '');
L.push('## Pass / Fail / Blocked by endpoint and category (graded checks)', '', `| Endpoint \\ Category | ${cats.join(' | ')} | Total |`, `|---|${cats.map(() => '---').join('|')}|---|`,
  ...eps.map(e => `| ${e} | ${cats.map(c => { const ks = checks.filter(k => k.endpoint === e && k.category === c); return ks.length ? pfb(ks) : ''; }).join(' | ')} | **${pfb(checks.filter(k => k.endpoint === e))}** |`),
  `| **Total** | ${cats.map(c => `**${pfb(checks.filter(k => k.category === c))}**`).join(' | ')} | **${pfb(checks)}** |`, '', 'Cells are PASS/FAIL/BLOCKED counts; INFO checks are not graded.', '');
L.push('## Cases', '', '| Case | Category | Verdict | PNRs | Summary | Evidence |', '|---|---|---|---|---|---|', ...R.map(r => `| ${r.id} | ${r.category} | ${r.verdict} | ${r.pnrs.map(p => `${p.pnr}${p.voided ? '' : ' (active)'}`).join(', ') || '-'} | ${cell(r.title)}: ${cell(r.summary).slice(0, 220)} | [${r.rel}/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/${r.rel}/_chain.md) |`), '');
L.push(`## Not executed (${NE.length})`, '', '| Test case | Source | Status | Reason |', '|---|---|---|---|', ...NE.map(c => `| ${c.id} | ${cell(c.src)} | ${c.typeRaw} | ${cell(c.actual)} |`), '');
L.push(`## New Gulf Air defects (${BUGS.bugs.length})`, '');
for (const b of BUGS.bugs) {
  L.push(`### ${b.id} · ${b.severity} · ${b.endpoint} — ${b.title}`, '', `- **Notion:** ${b.notionUrl ? `[${b.notionTitle || 'card'}](${b.notionUrl})` : 'draft only (not created)'}`, ...(b.notionStatus ? [`- **Notion Status:** ${b.notionStatus} · Priority ${b.notionPriority} (checked ${String(b.notionCheckedAt).slice(0, 16).replace('T', ' ')} UTC)`] : []), `- **Cases:** ${b.cases.join(', ')}`, `- **Repro:**`, ...b.repro.split('\n').map(x => `  ${x}`), `- **Expected:** ${b.expected}`, `- **Actual:** ${b.actual}`, `- **Correlation IDs:** ${b.cids.join(', ')}`, `- **Evidence:** ${b.evidence.map(p => `\`retests/gulfair_reissue_ne6_2026-12-14/${p}\``).join(', ')}`, ...(b.related ? [`- **Related:** ${b.related}`] : []), '');
}
if (BUGS.notReproduced?.length) L.push('## Oman Air (#66441) bug patterns not reproduced on Gulf Air', '', ...BUGS.notReproduced.map(n => `- ${n.bug} ${n.title}: ${n.note}`), '');
L.push('## #66441 coverage', '', `CSV rows (${D.coverage.total}): ${JSON.stringify(D.coverage.csvStatus || D.coverage.summary)}. ADO Test Cases (${D.coverage.adoTotal}): ${JSON.stringify(D.coverage.adoStatus || D.coverage.adoSummary)}.`, D.coverage.audit ? `First-pass audit: ${D.coverage.audit.v1Executed} CSV rows were credited through the 27 suites (0 standalone runs; ${D.coverage.audit.v1DedicatedCheck} with a dedicated check, ${D.coverage.audit.v1DeclaredOnly.length} declared only: ${D.coverage.audit.v1DeclaredOnly.join(', ')}); the ${D.coverage.adoTotal} ADO Test Cases were only mapped by endpoint tag.` : '', `Full map: \`retests/gulfair_reissue_ne6_2026-12-14/_coverage_66441.md\`.`, '');
L.push('## Active PNRs / cleanup', '', D.cleanupIntro, '', ...D.cleanupItems.map(x => `- ${x.replace(/&middot;/g, '·').replace(/<[^>]+>/g, '')}`), '');
L.push('## Paths', '', '- Evidence: `retests/gulfair_reissue_ne6_2026-12-14/<case>/` (`NN_<Step>_req_res.json`, `_chain.md`, `_result.json`)', '- #66441 attachments: `retests/gulfair_reissue_ne6_2026-12-14/story_66441_attachments/` (credential values redacted in the local copies)', '- Timing: `_timing.jsonl`; calls: `_run_calls.jsonl`, `_probe_calls.jsonl`', '- Runner: `reissue/harness/gf/run_ne6.mjs`; reports: `reissue/harness/gf/make_report.js`, `make_md.mjs`; coverage: `coverage_66441.mjs`; scan: `secret_scan.mjs`', `- ${BUGS.secretScan || ''}`, '');
fs.writeFileSync(OUT, L.join('\n'));
console.log('wrote', OUT, L.length, 'lines');
