// Final cleanup sweep for the EgyptAir Split run: every booking in ~/.ndc/ms_split_ne5_state_w*.json not yet voided/cancelled gets
// Retrieve -> Void (open tickets) or CancelAfterHold (held) -> Retrieve. Writes <root>/cleanup_sweep.log and <root>/_active_pnrs.json.
// usage: . ms_env.sh; node split_sweep.mjs <root>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = path.resolve(process.argv[2] || '../../../retests/egyptair_split_ne5_2026-12-15');
process.env.NDC_LOG = path.join(ROOT, '_sweep_calls.jsonl');
const L = await import('../lib.mjs');
const dir = path.join(os.homedir(), '.ndc'); const lines = [], active = [];
for (const f of fs.readdirSync(dir).filter(x => /^ms_split_ne5_state_w.+\.json$/.test(x))) {
  const S = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const bk of Object.values(S.bookings || {})) {
    if (bk.voided) continue;
    const id = { credentialsSelector: bk.sel || 'EGY', ...L.idOf(bk), surName: bk.surName };
    const r = await L.retrieve(id); let c = null;
    if (bk.mode === 'Hold' && !L.tickets(r.res).length && r.status === 200) c = await L.cancelAfterHold(id);
    else if (r.status === 200) { const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided'); if (open.length) c = await L.voidTickets({ ...id, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }); }
    const r2 = await L.retrieve(id); const left = r2.status === 200 ? L.tickets(r2.res).filter(x => x.ticketStatus !== 'Voided') : [];
    const err = (x) => x && x.status >= 400 ? JSON.stringify(x.res?.Context || x.res).slice(0, 160) : '';
    const done = (c && c.status === 200 && !left.length) || (!c && r.status === 409 && /cancel/i.test(JSON.stringify(r.res?.Context || '')));
    if (done) { bk.voided = true; fs.writeFileSync(path.join(dir, f), JSON.stringify(S, null, 1)); }
    const line = `${bk.case} ${bk.pnr} ${bk.exchanged ? 'exchanged' : 'not-exchanged'} ${done ? 'VOIDED/CANCELLED' : 'ACTIVE'} | Retrieve ${r.status} cid ${r.correlationId} ${r.status === 200 ? r.res?.voidCapability + ' ' + L.tickets(r.res).map(x => x.ticketNumber + '(' + x.ticketStatus + ')').join(',') : err(r)}; ${c ? `${c.route.split('/').pop()} ${c.status} cid ${c.correlationId} ${err(c)}` : 'no action'}`;
    lines.push(line); console.log(line);
    if (!done) active.push({ pnr: bk.pnr, case: bk.case, exchanged: !!bk.exchanged, tickets: r.status === 200 ? L.tickets(r.res).map(x => `${x.ticketNumber}(${x.ticketStatus})`) : [], voidCapability: r.res?.voidCapability, lastAction: c ? `${c.route.split('/').pop()} ${c.status}` : 'none', lastCid: c?.correlationId ?? r.correlationId, error: err(c) || err(r) });
  }
}
fs.appendFileSync(path.join(ROOT, 'cleanup_sweep.log'), `# sweep ${new Date().toISOString()}\n${lines.join('\n')}\n`);
fs.writeFileSync(path.join(ROOT, '_active_pnrs.json'), JSON.stringify({ at: new Date().toISOString(), active }, null, 1));
console.log(`checked ${lines.length}, still active ${active.length}`);
