// Extract the embedded data objects (DATA / CASES / BUGS ...) from a report's inline script, without running UI code.
const fs = require('fs'), vm = require('vm');
module.exports = function loadEmbedded(file) {
  const h = fs.readFileSync(file, 'utf8');
  const s = h.match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  // keep only the leading data declarations (everything before the first DOM-touching line)
  const lines = s.split('\n'); const keep = [];
  for (const l of lines) { if (/^const root = document/.test(l)) break; keep.push(l); }
  const code = keep.join('\n').replace(/^const /gm, 'var ');
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx, { timeout: 20000 });
  return ctx;
};
if (require.main === module) {
  const ctx = module.exports(process.argv[2]);
  console.log('globals:', Object.keys(ctx).join(', '));
  const cases = ctx.CASES || (ctx.DATA && ctx.DATA.cases);
  console.log('cases', cases.length, 'bugs', (ctx.BUGS || []).length);
  if (ctx.DATA) console.log('DATA keys:', Object.keys(ctx.DATA).join(', '));
  if (ctx.BUGS && ctx.BUGS[0]) console.log('bug keys:', Object.keys(ctx.BUGS[0]).join(', '));
  // at = call start or end?  For consecutive traces in a case: at[i+1] - at[i] vs ms[i]
  let startLike = 0, endLike = 0, n = 0;
  for (const c of cases) { const tr = (c.trace || (c.evidence && c.evidence.traces) || []).filter(t => t.at && t.ms != null);
    for (let i = 1; i < tr.length; i++) { const d = Date.parse(tr[i].at) - Date.parse(tr[i - 1].at); n++;
      if (d >= tr[i - 1].ms - 5) startLike++; if (d >= tr[i].ms - 5) endLike++; } }
  console.log(`consecutive-trace pairs ${n}: consistent with at=START ${startLike}, with at=END ${endLike}`);
  const t = cases.flatMap(c => (c.trace || (c.evidence && c.evidence.traces) || [])).filter(t => t.at)[0];
  console.log('sample trace:', JSON.stringify(t).slice(0, 400));
}
