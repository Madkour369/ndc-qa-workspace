// Move every Availability artifact from the workspace root into archive/availability-module/<group>/,
// hash-verifying that no file is lost or modified.  Usage: node archive_availability.js <root> [--dry]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = process.argv[2], DRY = process.argv.includes('--dry');
const ARCH = path.join(ROOT, 'archive', 'availability-module');
const rules = [ // [test(name, isDir), group]
  [(n, d) => d && /^evidence/.test(n), 'reports'],
  [(n, d) => !d && /\.html$/i.test(n), 'reports'],
  [(n, d) => !d && /_bugs_for_azure\.(md|json)$/i.test(n), 'reports'],
  [(n, d) => !d && /\.csv$/i.test(n), 'test-cases'],
  [(n, d) => !d && /^ado_.*\.json$/i.test(n), 'ado-maps'],
  [(n, d) => !d && /^create_azure_bugs.*\.js$/i.test(n), 'scripts'],
  [(n, d) => !d && /\.postman_collection\.json$/i.test(n), 'postman'],
  [(n, d) => d && /^_backup_/.test(n), 'backups'],
];
const walk = (p, base = p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap(x => walk(path.join(p, x), base)) : [path.relative(base, p)];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

const entries = fs.readdirSync(ROOT).filter(n => n !== 'archive' && n !== 'reissue');
const plan = entries.map(n => { const d = fs.statSync(path.join(ROOT, n)).isDirectory(); const r = rules.find(([t]) => t(n, d)); return { n, d, g: r ? r[1] : null }; });
const unknown = plan.filter(p => !p.g);
if (unknown.length) { console.error('STOP - unclassified items, nothing moved:', unknown.map(p => p.n)); process.exit(2); }

// manifest BEFORE
const before = [];
for (const p of plan) for (const rel of (p.d ? walk(path.join(ROOT, p.n)).map(x => path.join(p.n, x)) : [p.n])) {
  const abs = path.join(ROOT, rel); before.push({ from: rel.replace(/\\/g, '/'), to: path.join('archive/availability-module', p.g, rel).replace(/\\/g, '/'), bytes: fs.statSync(abs).size, sha256: sha(abs) });
}
const groups = {}; plan.forEach(p => { groups[p.g] = (groups[p.g] || 0) + 1; });
console.log(`${plan.length} top-level items, ${before.length} files, ${(before.reduce((a, x) => a + x.bytes, 0) / 1048576).toFixed(1)} MB ->`, JSON.stringify(groups));
if (DRY) process.exit(0);

// MOVE (same volume: rename, contents untouched)
for (const p of plan) { const dst = path.join(ARCH, p.g, p.n); fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (fs.existsSync(dst)) throw new Error('destination exists, refusing to overwrite: ' + dst); fs.renameSync(path.join(ROOT, p.n), dst); }

// VERIFY AFTER
let bad = 0; for (const m of before) { const abs = path.join(ROOT, m.to); if (!fs.existsSync(abs) || sha(abs) !== m.sha256) { bad++; console.error('MISMATCH', m.to); } }
const left = fs.readdirSync(ROOT).filter(n => n !== 'archive' && n !== 'reissue');
console.log(`verified ${before.length - bad}/${before.length} files byte-identical at new paths; root leftovers: ${left.length ? left.join(', ') : 'none'}`);
fs.writeFileSync(path.join(ARCH, 'MANIFEST.sha256.csv'), 'original_path,archived_path,bytes,sha256\n' + before.map(m => `"${m.from}","${m.to}",${m.bytes},${m.sha256}`).join('\n') + '\n');
process.exit(bad ? 1 : 0);
