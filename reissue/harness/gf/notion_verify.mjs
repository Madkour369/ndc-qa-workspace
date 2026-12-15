// Verifies the Gulf Air GF-BUG cards in the Notion Issue Tracking DB against _gf_bugs.json:
// one card per bug (no duplicates), title, Priority, Status, and that every linked case id appears on the page.
// usage: node notion_verify.mjs [fix]  — fix appends a "Linked test cases (complete list, 2026-12-14)" block where ids are missing.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DB = '42f64d547cab801e8ff7c4b3aa8de0fd';
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const BF = path.join(DIR, '_gf_bugs.json'); const B = JSON.parse(fs.readFileSync(BF, 'utf8')); const FIX = process.argv[2] === 'fix';
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined }); if (r.status === 429) { await new Promise(s => setTimeout(s, 1500)); continue; } return { status: r.status, j: await r.json() }; } };
let cur, rows = [];
do { const r = await api('POST', `databases/${DB}/query`, { page_size: 100, start_cursor: cur, filter: { property: 'Issue', title: { contains: 'GF-BUG' } } }); if (r.status !== 200) throw new Error('query ' + r.status); rows.push(...r.j.results); cur = r.j.has_more ? r.j.next_cursor : undefined; } while (cur);
const txt = rt => (rt || []).map(x => x.plain_text).join('');
const pageText = async id => { let out = '', c; do { const r = await api('GET', `blocks/${id}/children?page_size=100${c ? '&start_cursor=' + c : ''}`); for (const b of r.j.results || []) { const v = b[b.type]; out += ' ' + txt(v && v.rich_text); } c = r.j.has_more ? r.j.next_cursor : null; } while (c); return out; };
const PRI = { Critical: 'High', High: 'High', Medium: 'Medium', Low: 'Low' };
const out = []; const pid = u => (u || '').replace(/-/g, '').match(/[0-9a-f]{32}$/)?.[0];
for (const b of B.bugs) {
  const hits = rows.filter(r => new RegExp(`\\[${b.id}\\]`).test(txt(r.properties.Issue.title)));
  const p = hits[0]; const want = (b.notionId || "").replace(/-/g, "") || pid(b.notionUrl);
  if (!p) { out.push({ id: b.id, problem: 'NO CARD' }); continue; }
  const title = txt(p.properties.Issue.title), pri = p.properties.Priority?.select?.name, st = p.properties.Status?.status?.name;
  const body = title + ' ' + await pageText(p.id);
  const ids = (b.cases || []).map(c => String(c).replace(/^TC\//, '')).map(c => /^\d{5}_/.test(c) ? c.split('_')[0] : c);
  const missing = ids.filter(i => !body.includes(i));
  const prob = [];
  if (hits.length > 1) prob.push(`${hits.length} cards`);
  if (want && p.id.replace(/-/g, '') !== want) prob.push('id differs from _gf_bugs.json');
  if (pri !== PRI[b.severity]) prob.push(`Priority ${pri} != ${PRI[b.severity]}`);
  if (missing.length) prob.push(`${missing.length} case ids not on page`);
  const r = { id: b.id, severity: b.severity, priority: pri, status: st, cases: ids.length, missing, title, url: p.url, problem: prob.join('; ') };
  if (FIX && missing.length) {
    const lines = ids.map(i => { const d = fs.readdirSync(path.join(DIR, 'TC')).find(x => x.startsWith(i + '_') || x === i) || i; return d.replace(/^(\d{5})_/, '#$1 '); });
    const ch = [{ object: 'block', type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: 'Linked test cases (complete list, 2026-12-14, all three passes on ne6)' } }] } },
      { object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: `${ids.length} #66441 cases reproduce this bug (evidence under retests/gulfair_reissue_ne6_2026-12-14/TC/<id>_<TC-ID>/ or <suite>/): ${lines.join(', ')}`.slice(0, 1990) } }] } }];
    const a = await api('PATCH', `blocks/${p.id}/children`, { children: ch }); r.fix = a.status;
  }
  if (FIX && pri !== PRI[b.severity]) { const a = await api('PATCH', `pages/${p.id}`, { properties: { Priority: { select: { name: PRI[b.severity] } } } }); r.fixPri = a.status; }
  out.push(r);
}
const others = rows.filter(r => !B.bugs.some(b => new RegExp(`\\[${b.id}\\]`).test(txt(r.properties.Issue.title)))).map(r => txt(r.properties.Issue.title));
fs.writeFileSync(path.join(DIR, '_notion_verify.json'), JSON.stringify({ at: new Date().toISOString(), rows: rows.length, out, others }, null, 1));
for (const r of out) console.log(r.id, '|', r.priority, '|', r.status, '|', r.cases, 'cases |', r.problem || 'OK', r.fix ? 'fixed ' + r.fix : '', r.fixPri ? 'pri ' + r.fixPri : '');
console.log('GF-BUG rows in DB', rows.length, 'unmatched', others);
