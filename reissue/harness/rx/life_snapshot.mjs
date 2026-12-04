// Snapshot one TC-LIFE run (its own fresh PNR) under the RXQC bug it retests: st.meta.life[<RXQC>] + masked evidence file.
// Usage: node life_snapshot.mjs <RXQC-id> <TC-LIFE-id> <booking key> [fromISO] [toISO]
import fs from 'node:fs';
import path from 'node:path';
import { L, st, EV_DIR, save } from './cfg.mjs';
const [rx, tc, key, fromArg, toArg] = process.argv.slice(2);
const b = st.bookings[key]; const r = st.results?.[tc];
if (!b || !r) throw new Error(`missing booking ${key} or result ${tc}`);
const from = fromArg || new Date(Date.parse(b.createdAt) - 5 * 60e3).toISOString(), to = toArg || new Date().toISOString();
const log = path.join(EV_DIR, 'calls.masked.jsonl');
const calls = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map(JSON.parse).filter(c => c.case === tc && c.at >= from && c.at <= to);
const out = path.join(EV_DIR, 'retest-2026-12-04'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, `${rx}.masked.json`), JSON.stringify(calls.map(c => L.mask({ n: c.n, at: c.at, route: c.route, status: c.status, correlationId: c.correlationId, req: c.req, res: c.res })), null, 1));
const short = (route) => route.split('/').pop();
st.meta.life = { ...(st.meta.life || {}), [rx]: { case: tc, key, pnr: b.pnr, status: r.status, note: L.maskText(r.note), voided: b.voided, voidNote: b.voidNote,
  http: calls.map(c => `${short(c.route)} ${c.status}`), cids: calls.filter(c => /Reissue|SeatMap|Book$|Void/.test(c.route)).map(c => `${short(c.route)}=${c.correlationId}`), evidence: `reissue/evidence/riyadhair-${L.ENV_TAG}/retest-2026-12-04/${rx}.masked.json`, from, to } };
save(); console.log(rx, tc, b.pnr, r.status, 'calls', calls.length, 'voided', b.voided);
