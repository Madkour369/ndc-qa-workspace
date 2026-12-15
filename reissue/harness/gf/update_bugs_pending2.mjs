// Third pass follow-up: links the 4 infant/mixed-type split cases (79674-79677) that the paxIds regex in
// update_bugs_pending.mjs missed to GF-BUG-22, and appends one paragraph to its Notion card. usage: node update_bugs_pending2.mjs [dry]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const BF = path.join(DIR, '_gf_bugs.json'); const B = JSON.parse(fs.readFileSync(BF, 'utf8')); const DRY = process.argv[2] === 'dry';
const T = id => `TC/${fs.readdirSync(path.join(DIR, 'TC')).find(x => x.startsWith(id + '_'))}`;
const ADD = ['79674', '79675', '79676', '79677'];
const b22 = B.bugs.find(x => x.id === 'GF-BUG-22');
for (const id of ADD) { const c = T(id); if (!b22.cases.includes(c)) b22.cases.push(c); }
B.thirdPass.splitFails = [...new Set([...B.thirdPass.splitFails, ...ADD])].sort();
const txt = 'Also linked (2026-12-14): 79676 TC-SPLIT-BIZ-02 (one adult selected without the infant travelling with them) and 79677 TC-SPLIT-BIZ-03 (infant paired with the wrong adult) return 200 and price "ADT x2, INF x1"; 79674 TC-SPLIT-VAL-14 (paxIds on ADT only, CHD without ids) returns 200 priced "ADT x2, CHD x1"; 79675 TC-SPLIT-BIZ-01 (infant alone, paxIds ["PAX3"]) is refused only by the count rule: 400 NDC-INT-TEC-A0001 "PredicateValidator: INF count must be less than or equal to ADT count." (expected 409: infant cannot be split from its adult). The paxIds are not checked against parentPaxRefId in any of these cases.';
b22.actual += ' ' + txt;
if (DRY) { console.log('dry', b22.cases.length); process.exit(0); }
fs.writeFileSync(BF, JSON.stringify(B, null, 1));
const TK = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const r = await fetch(`https://api.notion.com/v1/blocks/${b22.notionId}/children`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + TK, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' }, body: JSON.stringify({ children: [{ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: txt } }] } }] }) });
console.log('cases', b22.cases.length, 'append', r.status);
