// Builds run_tc.mjs = run_tc.src.mjs with the shared helpers of run_ne6.mjs (formatting, Ev, booking, void, checks) inlined.
import fs from 'node:fs';
const src = fs.readFileSync('run_tc.src.mjs', 'utf8'); const ne6 = fs.readFileSync('run_ne6.mjs', 'utf8').split('\n');
let h = [...ne6.slice(18, 37), ...ne6.slice(43, 288)].join('\n');
const rep = (a, b) => { if (!h.includes(a)) throw new Error('patch anchor missing: ' + a.slice(0, 60)); h = h.replace(a, b); };
rep('seat = false, anc = false } = {}) {', 'seat = false, anc = false, dob = null } = {}) {');
rep("if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }",
  "{ const INFN = ['Jo', 'Al', 'Bo', 'Ed']; let ii = 0; if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { const n = INFN[ii++ % 4]; p.name.first = n; if (p.travelDocument?.name) p.travelDocument.name.first = n; } }\n  if (dob) for (const p of Object.values(pp.passengersList)) { const d = dob[p.passengerTypeCode]; if (!d || !pax[p.passengerTypeCode]) continue; p.birthDate = d; if (p.travelDocument) { p.travelDocument.birthDate = d; if (p.passengerTypeCode === 'INF') p.travelDocument.issuanceDate = new Date(Date.parse(d.slice(0, 10) + 'T00:00:00Z') + 30 * 86400000).toISOString().slice(0, 10) + 'T00:00:00'; } }");
rep("response: m.res, note:", "response: m.res, ...(rec.resHeaders ? { responseHeaders: rec.resHeaders } : {}), note:");
fs.writeFileSync('run_tc.mjs', src.replace('// @@HELPERS@@', '// ---- shared helpers inlined from run_ne6.mjs by build_run_tc.mjs ----\n' + h + '\n// ---- end of shared helpers ----'));
console.log('run_tc.mjs written', fs.statSync('run_tc.mjs').size, 'bytes');
