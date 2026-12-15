// Third pass (80 released PENDING #66441 cases, 2026-12-14): raises GF-BUG-22 to High with the Exchange evidence,
// links the duplicates to GF-BUG-01/09/10/18/22 in _gf_bugs.json and updates the GF-BUG-22 Notion card
// (title, Priority, appended "Update" section). usage: node update_bugs_pending.mjs [dry]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const BF = path.join(DIR, '_gf_bugs.json'); const B = JSON.parse(fs.readFileSync(BF, 'utf8')); const DRY = process.argv[2] === 'dry';
const T = id => { const d = fs.readdirSync(path.join(DIR, 'TC')).find(x => x.startsWith(id + '_')); if (!d) throw new Error('no TC dir ' + id); return `TC/${d}`; };
const res = id => JSON.parse(fs.readFileSync(path.join(DIR, T(id), '_result.json'), 'utf8'));
// every third-pass split case whose partial selection was accepted (FAIL on the TC-SPLIT-NEG-10 check or a paxIds validation check)
const splitFails = fs.readdirSync(path.join(DIR, 'TC')).filter(d => /^(796[5-9]\d|797[01]\d)_/.test(d)).map(d => d.split('_')[0]).filter(id => { const r = res(id); return r.verdict === 'FAIL' && r.checks.some(k => k.verdict === 'FAIL' && /(TC-SPLIT-NEG-10|GF-BUG-22)/.test(k.ref + k.name) || (k.verdict === 'FAIL' && /paxId|split/i.test(k.name))); });
const exReissued = splitFails.filter(id => res(id).checks.some(k => k.verdict === 'FAIL' && /does not reissue the passengers that were not selected/.test(k.name)));
const b22 = B.bugs.find(b => b.id === 'GF-BUG-22');
Object.assign(b22, {
  severity: 'High', endpoint: 'Reissue/Reshop, Exchange',
  title: 'passengers[].paxIds is ignored: a one-passenger selection is priced and exchanged for the whole PNR (passengers who were not selected get new tickets); invalid paxIds are accepted; Eligibility has no isSplitSupported',
  repro: b22.repro + '\n--- Update 2026-12-14 (on-hold split cases released) ---\n1. Book DXB-BAH D+30, 2 ADT, UAE (OXXUUP, 79686; Retrieve ids PAX1, PAX2, tickets 722137052646 / 722137052647).\n2. Reshop D+37 with passengers [{ADT, count 1, paxIds ["PAX2"]}] -> Reprice offers[0] -> Exchange -> Retrieve.\n3. Same with 2 ADT + 1 INF selecting the adult and the infant (OZSODZ, 79716), and with 3 ADT selecting one or two adults (79691, 79703, 79709-79711, 79715).',
  expected: 'Gulf Air has no split support (Eligibility returns only isChangeable), so a partial paxIds selection must be rejected with 409 (TC-SPLIT-NEG-10) and nothing changes on the PNR; invalid paxIds (unknown, duplicated, wrong type, non-array, blank, 5000 characters) are rejected; Eligibility returns isSplitSupported = false (TC-SPLIT-REG-01).',
  actual: b22.actual + ` Update 2026-12-14: the one-passenger selection is priced for the whole booking (Reshop/Reprice "ADT x2") and Exchange returns 200 and reissues EVERY passenger on the same PNR: 79686 PAX1 722137052646 -> 722137052648 although only PAX2 was selected (PAX2 722137052647 -> 722137052649). Reproduced in ${exReissued.length} Exchange cases (${exReissued.join(', ')}). Every paxIds validation case returns 200 (unknown id, id under the wrong type, id listed twice, count != number of ids, paxIds as a string, blank, 5000 characters, SQL-like text, upper/lower case); Eligibility returns {"isChangeable":true} with no isSplitSupported (79655/79656).`,
  cids: [...b22.cids, '79686 Reshop PAX2 only e4052e39-d709-429d-8a85-2b89780c3116', '79686 Reprice b9c96b8e-4e00-4256-ab1d-fd2fc3528197', '79686 Exchange fbe83a15-a5ef-4344-b1f1-63b835d83d51', '79686 Retrieve after c5b9f688-903e-45cf-af47-87a3943db7dc', '79716 Exchange (ADT+INF selected) 5fdcb263-d16d-4879-b4c3-12e0fb1fd7c6', '79699 Reshop partial on non-split supplier 8404d266-eff8-4e03-8fb8-4fb110847d1d'],
  evidence: [...b22.evidence, `${T('79686')}/06_Retrieve_BeforeSplit_req_res.json`, `${T('79686')}/07_Reshop_Split_req_res.json`, `${T('79686')}/09_Exchange_Split_req_res.json`, `${T('79686')}/10_Retrieve_AfterSplit_req_res.json`, `${T('79716')}/10_Exchange_Split_req_res.json`, `${T('79699')}/06_Reshop_NEG-10_req_res.json`],
  related: 'Root cause shared with GF-BUG-09 (passenger types/counts not validated). Active PNRs: every Exchange case left a reissued PNR that Void refuses (GF-BUG-07).',
});
for (const id of splitFails) { const c = T(id); if (!b22.cases.includes(c)) b22.cases.push(c); }
const LINK = { 'GF-BUG-01': ['79595'], 'GF-BUG-09': ['79645', '79646', '79660'], 'GF-BUG-10': ['79692', '79694'], 'GF-BUG-18': ['79644'] };
for (const [id, tcs] of Object.entries(LINK)) { const b = B.bugs.find(x => x.id === id); for (const t of tcs) { const c = T(t); if (!b.cases.includes(c)) b.cases.push(c); } b.tcRepro = (b.tcRepro || '') + ` Third pass (released on-hold cases): ${tcs.map(t => T(t).slice(3)).join(', ')}.`; }
B.thirdPass = { at: new Date().toISOString(), splitFails, exReissued, linked: LINK };
fs.writeFileSync(BF, JSON.stringify(B, null, 1));
console.log(`GF-BUG-22 cases ${b22.cases.length}; split FAILs ${splitFails.length}; Exchange reissued unselected ${exReissued.length}`);
if (DRY || !b22.notionId) { console.log(DRY ? 'dry: Notion not touched' : 'no notionId'); process.exit(0); }
const TK = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + TK, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: JSON.stringify(b) }); return { status: r.status, j: await r.json() }; };
const rt = s => { const o = []; s = String(s); for (let i = 0; i < s.length; i += 1900) o.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return o; };
const blk = (type, s) => ({ object: 'block', type, [type]: { rich_text: rt(s), ...(type === 'code' ? { language: 'plain text' } : {}) } });
const title = `[GF-BUG-22][GulfAir][Reissue][${b22.endpoint}] – ${b22.title}`;
const p = await api('PATCH', `pages/${b22.notionId}`, { properties: { Issue: { title: rt(title) }, Priority: { select: { name: 'High' } } } });
console.log('page', p.status, p.status !== 200 ? JSON.stringify(p.j).slice(0, 200) : '');
const children = [blk('heading_3', 'Update 2026-12-14: on-hold split cases run (severity raised to High)'),
  blk('paragraph', 'Gulf Air has no split support (Eligibility returns only {"isChangeable":true}). A one-passenger paxIds selection is still accepted, priced for the whole booking, and Exchange reissues every passenger on the same PNR, including the passengers that were not selected.'),
  ...b22.repro.split('--- Update 2026-12-14 (on-hold split cases released) ---\n')[1].split('\n').filter(Boolean).map(x => blk('bulleted_list_item', x)),
  blk('paragraph', 'Expected: ' + b22.expected), blk('paragraph', 'Actual: ' + b22.actual.split(' Update 2026-12-14: ')[1]),
  blk('code', b22.cids.slice(-6).join('\n')), ...b22.evidence.slice(-6).map(e => blk('bulleted_list_item', `retests/gulfair_reissue_ne6_2026-12-14/${e}`)),
  blk('paragraph', `All affected #66441 cases: ${splitFails.join(', ')}.`)];
const a = await api('PATCH', `blocks/${b22.notionId}/children`, { children }); console.log('append', a.status, a.status !== 200 ? JSON.stringify(a.j).slice(0, 200) : '');
b22.notionTitle = title; fs.writeFileSync(BF, JSON.stringify(B, null, 1));
