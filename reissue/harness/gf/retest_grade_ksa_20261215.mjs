// Gulf Air ne6 KSA-only retest 2026-12-15 (credentialsSelector KSA only; UAE/EGY excluded and blocked by ksa_only_guard.mjs): grades every GF-BUG from the re-run cases.
// For each bug: the checks that FAILED for it on 2026-12-14 (same case, same check name; numbers ignored) must now PASS.
// Fixed = every such check found and PASS. Not fixed = any FAIL. Inconclusive = a check missing / BLOCKED / case not run.
// GF-BUG-08 and GF-BUG-17 are graded from the call logs (Retrieve voidCapability vs Void result; Retrieve after Void).
// usage: node retest_grade_20261215.mjs   -> <NEW>/_bug_verdicts.json + _bug_verdicts.md
import fs from 'node:fs'; import path from 'node:path';
const OLD = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const NEW = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_retest_ne6_ksa_2026-12-15';
const B = JSON.parse(fs.readFileSync(path.join(OLD, '_gf_bugs.json'), 'utf8'));
const dirOf = (root, c) => { if (/^GF-/.test(c)) return fs.existsSync(path.join(root, c)) ? c : null; const id = c.replace(/^TC\//, '').split('_')[0]; const d = fs.existsSync(path.join(root, 'TC')) ? fs.readdirSync(path.join(root, 'TC')).find(x => x === id || x.startsWith(id + '_')) : null; return d ? `TC/${d}` : null; };
const res = (root, c) => { const d = dirOf(root, c); return d && fs.existsSync(path.join(root, d, '_result.json')) ? { d, r: JSON.parse(fs.readFileSync(path.join(root, d, '_result.json'), 'utf8')) } : null; };
const norm = s => String(s).replace(/\b(UAE|KSA)\b/gi, 'SEL').replace(/\b(AED|SAR)\b/gi, 'CUR').replace(/-?\d+(\.\d+)?/g, '#').replace(/\s+/g, ' ').trim().toLowerCase();
// bug -> [case, regex on the check name | null (= every check that failed in that case on 12-14)]
const PLAN = {
  'GF-BUG-01': [['TC/79506', null], ['TC/79569', null], ['GF-BIZ-01', /Light fare: change penalty/]],
  'GF-BUG-02': [['TC/79562', null], ['TC/79560', null]],
  'GF-BUG-03': [['TC/79444', null], ['TC/79629', null]],
  'GF-BUG-04': [['TC/79532', null], ['TC/79636', null]],
  'GF-BUG-05': [['TC/79563', null], ['GF-POS-01', /priceDetails equals the V2 Search price/]],
  'GF-BUG-06': [['TC/79507', null], ['GF-POS-01', /exchange penalty text returned/]],
  'GF-BUG-07': [['TC/79538', null], ['GF-POS-01', /voided the same day|Void/i]],
  'GF-BUG-09': [['TC/79431', null], ['TC/79645', null]],
  'GF-BUG-10': [['TC/79446', null], ['GF-COM-01', /duplicate Exchange|superseded/]],
  'GF-BUG-11': [['TC/79631', null], ['TC/79632', null], ['GF-NEG-01', /unknown PNR|bookingToken of B/]],
  'GF-BUG-12': [['TC/79438', null], ['GF-VAL-01', /unknown origin|far date|beyond schedule/]],
  'GF-BUG-13': [],
  'GF-BUG-14': [['GF-POS-01', /carrierCode|flight number format/]],
  'GF-BUG-15': [['GF-POS-06', /baggage\/priceClass references resolve/]],
  'GF-BUG-16': [['TC/79469', null], ['TC/79471', null], ['GF-NEG-01', /wrong gdsPNR/]],
  'GF-BUG-18': [['TC/79644', null], ['TC/79589', null]],
  'GF-BUG-19': [['TC/79594', null]],
  'GF-BUG-20': [['TC/79602', null], ['TC/79634', null]],
  'GF-BUG-21': [['TC/79635', null]],
  'GF-BUG-22': [['TC/79686', null], ['TC/79657', null], ['TC/79656', null], ['TC/79661', null]],
  'GF-BUG-23': [['TC/TC-RI-SEARCH-BND-03', null]],
  'GF-BUG-24': [['TC/79510', null]],
  'GF-BUG-25': [['TC/79616', null]],
};
const out = [];
for (const b of B.bugs) {
  const rows = [];
  for (const [c, rx] of PLAN[b.id] || []) {
    const o = res(OLD, c), n = res(NEW, c);
    const want = (o?.r.checks || []).filter(k => k.verdict === 'FAIL' && (!rx || rx.test(k.name)));
    if (!want.length) { rows.push({ case: c, note: 'no failing check on 2026-12-14 for this bug (not graded)' }); continue; }
    if (!n) { rows.push({ case: c, verdict: 'NOT RUN', checks: want.map(k => ({ name: k.name, old: k.detail })) }); continue; }
    const checks = want.map(k => { const m = n.r.checks.filter(x => norm(x.name) === norm(k.name)); const v = !m.length ? 'MISSING' : m.some(x => x.verdict === 'FAIL') ? 'FAIL' : m.every(x => x.verdict === 'PASS') ? 'PASS' : m[0].verdict; return { name: k.name, now: v, detail: m.map(x => x.detail).join(' | ').slice(0, 400), old: String(k.detail).slice(0, 300) }; });
    rows.push({ case: n.d, caseVerdict: n.r.verdict, verdict: checks.some(x => x.now === 'FAIL') ? 'FAIL' : checks.every(x => x.now === 'PASS') ? 'PASS' : 'INCONCLUSIVE', checks, cids: (n.r.rows || []).map(r => `${r.step}=${r.cid}`) });
  }
  out.push({ id: b.id, severity: b.severity, title: b.title, rows });
}
// ---- log-based bugs (08, 17) ----
const logs = fs.readdirSync(NEW).filter(f => /^_(run_calls|tc_calls_w\d+)\.jsonl$/.test(f)).flatMap(f => fs.readFileSync(path.join(NEW, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)));
const SELS = {}; for (const c of logs) { const s = c.req?.credentialsSelector ?? '(none)'; SELS[s] = (SELS[s] || 0) + 1; } console.log('selectors sent:', JSON.stringify(SELS));
const by = {}; for (const c of logs) { const pnr = c.req?.pnr || c.res?.pnr; if (pnr) (by[pnr] ||= []).push(c); }
const b08 = [], b17 = [];
for (const [pnr, cs] of Object.entries(by)) {
  cs.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const ex = cs.find(c => /Exchange$/.test(c.route) && c.status === 200);
  const firstR = cs.find(c => /Retrieve$/.test(c.route) && c.status === 200);
  const v = cs.find(c => /Void$/.test(c.route));
  if (firstR && v && (!ex || Date.parse(v.at) < Date.parse(ex.at))) b08.push({ pnr, voidCapability: firstR.res?.voidCapability, voidStatus: v.status, voidCid: v.correlationId, retrieveCid: firstR.correlationId });
  const vOk = cs.find(c => /Void$/.test(c.route) && c.status === 200);
  if (vOk) { const after = cs.find(c => /Retrieve$/.test(c.route) && Date.parse(c.at) > Date.parse(vOk.at)); if (after) b17.push({ pnr, status: after.status, cid: after.correlationId, err: JSON.stringify(after.res?.Context || after.res?.context || after.res?.bookingStatus || '').slice(0, 160), raw: !!(after.res?.OriginalSupplierResponse || after.res?.OriginalSupplierRequest) }); }
}
const bad08 = b08.filter(x => /NotAllowed/i.test(String(x.voidCapability)) && x.voidStatus === 200);
out.find(x => x.id === 'GF-BUG-08').rows.push({ case: 'all retest bookings (call logs)', verdict: !b08.length ? 'INCONCLUSIVE' : bad08.length ? 'FAIL' : 'PASS', summary: `${b08.length} fresh bookings voided before any Exchange: voidCapability on the first Retrieve ${JSON.stringify([...new Set(b08.map(x => x.voidCapability))])}; ${bad08.length} said VoidNotAllowed but Void returned 200`, sample: b08.slice(0, 3) });
const bad17 = b17.filter(x => x.status >= 400);
out.find(x => x.id === 'GF-BUG-17').rows.push({ case: 'all retest bookings (call logs)', verdict: !b17.length ? 'INCONCLUSIVE' : bad17.length ? 'FAIL' : 'PASS', summary: `${b17.length} Retrieves after a successful Void: ${bad17.length} returned 4xx (${[...new Set(bad17.map(x => x.status + ' ' + x.err))].join('; ').slice(0, 260)}), ${bad17.filter(x => x.raw).length} with raw supplier payload`, sample: (bad17.length ? bad17 : b17).slice(0, 3) });
for (const b of out) { if (b.id === 'GF-BUG-13') { b.rows.push({ case: 'GF-CAP-02 (EGY selector)', note: 'Not run: the bug is specific to the EGY credentialsSelector, excluded from this KSA-only run' }); b.verdict = 'Not testable under KSA'; continue; } const g = b.rows.filter(r => r.verdict); b.verdict = !g.length ? 'INCONCLUSIVE' : g.some(r => r.verdict === 'FAIL') ? 'Not Fixed' : g.every(r => r.verdict === 'PASS') ? 'Fixed' : 'Inconclusive'; }
fs.writeFileSync(path.join(NEW, '_bug_verdicts.json'), JSON.stringify({ at: new Date().toISOString(), selectorsSent: SELS, out }, null, 1));
const md = ['# Gulf Air ne6 KSA-only retest 2026-12-15: per-bug verdicts (credentialsSelector KSA)', '', '| Bug | Verdict | Case | Case verdict | Check (12-14 FAIL) | Now | Detail now |', '|---|---|---|---|---|---|---|'];
for (const b of out) for (const r of b.rows) { if (r.checks) for (const k of r.checks) md.push(`| ${b.id} | ${b.verdict} | ${r.case} | ${r.verdict} | ${k.name.replace(/\|/g, '/')} | ${k.now} | ${String(k.detail).replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 220)} |`); else md.push(`| ${b.id} | ${b.verdict} | ${r.case} | ${r.verdict || '-'} | ${(r.summary || r.note || '').replace(/\|/g, '/')} | | |`); }
fs.writeFileSync(path.join(NEW, '_bug_verdicts.md'), md.join('\n') + '\n');
for (const b of out) console.log(b.id, b.verdict, '|', b.rows.map(r => `${r.case.split('_')[0]}:${r.verdict || 'n/a'}`).join(' '));
