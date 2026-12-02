// Data-preservation check: every identifier / text fragment of the old report must exist in the new one.
// Usage: node check_data.js <oldDir> <newDir>
const fs = require('fs'), path = require('path');
const loadEmbedded = require('./load_embedded.js');
const [OLD, NEW] = process.argv.slice(2);
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&rarr;/g, '→').replace(/&amp;/g, '&');
const text = h => decode(h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const norm = s => decode(String(s)).replace(/\s+/g, ' ').trim();
let bad = 0;
for (const f of fs.readdirSync(NEW).filter(x => x.endsWith('.html') && !x.includes('_TimeBreakdown'))) {
  const o = fs.readFileSync(path.join(OLD, f), 'utf8'), n = fs.readFileSync(path.join(NEW, f), 'utf8');
  const nText = text(n), nRaw = decode(n);
  const issues = [];
  const tok = (re, label) => { const s = new Set((o.match(re) || []).map(x => x.toLowerCase())); const miss = [...s].filter(x => !nRaw.toLowerCase().includes(x)); if (miss.length) issues.push(`${label}: ${miss.length}/${s.size} missing e.g. ${miss.slice(0, 3).join(', ')}`); return s.size; };
  const nU = tok(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, 'UUIDs');
  const nA = tok(/edit\/\d{5}/g, 'ADO links');
  const nB = tok(/BUG-\d{2,}/g, 'BUG IDs');
  const nE = tok(/evidence[\w\/.-]*\.(?:png|json)/g, 'evidence paths');
  // statuses per test case
  const newSt = Object.fromEntries([...n.matchAll(/<details class="tc (\w+)" id="tc-([^"]+)">/g)].map(m => [decode(m[2]), m[1]]));
  const MAP = { 'PASS': 'PASS', 'FAIL/DEFECT': 'FAIL', 'BLOCKED': 'BLOCKED', 'EDGE CASE': 'EDGE', 'NOT EXECUTED': 'NE' };
  let src = [];
  if (/<script[^>]*>\s*\n?const (DATA|CASES) =/.test(o)) { const ctx = loadEmbedded(path.join(OLD, f)); const cs = ctx.CASES || ctx.DATA.cases;
    src = cs.map(c => ({ id: c.id, st: c.status, fields: [c.title, c.actual, c.exp || c.expected, c.pre || c.preconditions, c.data].filter(Boolean) }));
    if (ctx.DATA) for (const b of ctx.DATA.bugs) for (const x of [b.title, b.md, b.expected, b.actual]) if (x && !nText.includes(norm(x).slice(0, 300))) issues.push('bug text missing: ' + b.id);
  } else { // retest: old static text fragments
    // block-level fragments: text of each cell / paragraph / list item / heading / line, never joined across blocks
    // UI chrome is excluded: filter-button bars and table column headings
    const body = o.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<title>[\s\S]*?<\/title>/, ' ')
      .replace(/<div class="bar" id="[^"]+">[\s\S]*?<\/div>/g, ' ').replace(/<thead>[\s\S]*?<\/thead>/g, ' ');
    const frags = [...new Set(body.split(/<\/?(?:td|th|tr|p|li|ul|ol|h1|h2|div|section|table|thead|tbody|summary|details|header|br)\b[^>]*>/i)
      .map(x => decode(x.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()).filter(x => x.length >= 25))];
    const lost = frags.filter(x => !nText.includes(x));
    if (lost.length) issues.push(`text fragments: ${lost.length}/${frags.length} not found e.g. ${lost.slice(0, 4).map(x => JSON.stringify(x.slice(0, 90))).join(' | ')}`);
    src = [...o.matchAll(/<tr data-st="([^"]+)"><td>([^<]+)<\/td>/g)].map(m => ({ id: m[2], st: m[1], fields: [] }));
  }
  const stBad = src.filter(c => newSt[c.id] !== MAP[c.st]);
  if (stBad.length) issues.push(`status mismatch/missing: ${stBad.length} e.g. ${stBad.slice(0, 3).map(c => c.id + ' ' + c.st + '→' + newSt[c.id]).join(', ')}`);
  const fBad = src.filter(c => c.fields.some(x => !nText.includes(norm(x))));
  if (fBad.length) issues.push(`case text fields missing: ${fBad.length} e.g. ${fBad.slice(0, 3).map(c => c.id).join(', ')}`);
  console.log(`${issues.length ? 'FAIL' : 'OK  '} ${f.padEnd(46)} cases=${src.length} uuids=${nU} ado=${nA} bugIds=${nB} evidence=${nE}`);
  issues.forEach(i => console.log('      ' + i)); if (issues.length) bad++;
}
console.log(bad ? `\n${bad} report(s) with data issues` : '\nAll reports: no data lost');
process.exit(bad ? 1 : 0);
