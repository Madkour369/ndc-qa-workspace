// Creates Notion cards in the Issue Tracking DB for the curated Gulf Air bugs in _gf_bugs.json (duplicate check first).
// usage: node notion_cards.mjs [dry]   — writes notionUrl/notionTitle back into _gf_bugs.json; stops on a block-limit error and keeps the drafts.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DB = '42f64d547cab801e8ff7c4b3aa8de0fd';
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const BF = path.join(DIR, '_gf_bugs.json'); const B = JSON.parse(fs.readFileSync(BF, 'utf8'));
const DRY = process.argv[2] === 'dry';
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, j: await r.json() }; };
let cur, rows = [];
do { const r = await api('POST', `databases/${DB}/query`, { page_size: 100, start_cursor: cur }); if (r.status !== 200) throw new Error('query ' + r.status + ' ' + JSON.stringify(r.j).slice(0, 200)); rows.push(...r.j.results); cur = r.j.has_more ? r.j.next_cursor : undefined; } while (cur);
const titles = rows.map(p => ({ id: p.id, url: p.url, t: p.properties.Issue.title.map(x => x.plain_text).join('') }));
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const rt = (s) => { const out = []; s = String(s); for (let i = 0; i < s.length; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return out; };
const para = (s) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: rt(s) } });
const h3 = (s) => ({ object: 'block', type: 'heading_3', heading_3: { rich_text: rt(s) } });
const bullet = (s) => ({ object: 'block', type: 'bulleted_list_item', bulleted_list_item: { rich_text: rt(s) } });
const code = (s) => ({ object: 'block', type: 'code', code: { language: 'plain text', rich_text: rt(s) } });
const PRI = { Critical: 'High', High: 'High', Medium: 'Medium', Low: 'Low' };
const log = [];
for (const b of B.bugs) {
  const title = `[${b.id}][GulfAir][Reissue][${b.endpoint}] – ${b.title}`;
  b.notionTitle = title;
  const dup = titles.find(x => norm(x.t) === norm(title) || (norm(x.t).includes('gulfair') && norm(x.t).includes(norm(b.title).slice(0, 60))));
  if (b.notionUrl) { log.push(`${b.id}: already created ${b.notionUrl}`); continue; }
  if (dup) { b.notionUrl = dup.url; b.notionDuplicateOf = dup.id; log.push(`${b.id}: duplicate of existing card ${dup.url}`); continue; }
  const children = [
    para(`Severity: ${b.severity} · Endpoint: ${b.endpoint} · Environment: ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/) · Supplier GulfAir · Found 2026-12-14 by the Gulf Air Reissue QA run (story-driven from ADO #66441, which is the Oman Air Reissue story).`),
    h3('Steps to reproduce'), ...b.repro.split('\n').filter(Boolean).map(bullet),
    h3('Expected'), para(b.expected), h3('Actual'), para(b.actual),
    h3('Correlation IDs'), code(b.cids.join('\n')),
    h3('Evidence (local, raw staging payloads; credentials redacted)'), ...b.evidence.map(p => bullet(`retests/gulfair_reissue_ne6_2026-12-14/${p}`)),
    ...(b.related ? [h3('Related'), para(b.related)] : []),
  ];
  if (DRY) { log.push(`${b.id}: DRY ${title} (${children.length} blocks)`); continue; }
  const r = await api('POST', 'pages', { parent: { database_id: DB }, properties: { Issue: { title: rt(title) }, Status: { status: { name: 'Open' } }, Priority: { select: { name: PRI[b.severity] || 'Medium' } } }, children });
  if (r.status === 200) { b.notionUrl = r.j.url; b.notionId = r.j.id; log.push(`${b.id}: created ${r.j.url}`); fs.writeFileSync(BF, JSON.stringify(B, null, 1)); }
  else { b.notionError = `${r.status} ${r.j.code}: ${r.j.message}`.slice(0, 300); log.push(`${b.id}: FAILED ${b.notionError}`); fs.writeFileSync(BF, JSON.stringify(B, null, 1)); if (/limit|block|upgrade|plan/i.test(r.j.message || '')) { log.push('STOP: block/plan limit hit; remaining bugs kept as drafts in _gf_bugs.json'); break; } }
}
fs.writeFileSync(BF, JSON.stringify(B, null, 1));
console.log(log.join('\n'));
