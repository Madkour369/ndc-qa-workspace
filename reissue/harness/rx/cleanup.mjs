// Same-day cleanup: Void the current tickets of every RiyadhAir ne7 booking not yet voided/cancelled and not marked KEEP.
import { L, st, tk, retr, errOf, save, note } from './cfg.mjs';
for (const b of Object.values(st.bookings)) {
  if (b.voided || b.keep) continue;
  L.setCase('CLEANUP-' + b.key); const before = await retr(b);
  if (before.status !== 200) { b.voidNote = `(not voided: Retrieve ${before.status} ${errOf(before).slice(0, 60)})`; if (/cancel/i.test(errOf(before))) { b.voided = true; b.voidNote = '(already cancelled)'; } console.log(b.key, b.pnr, 'Retrieve', before.status); continue; }
  const t = tk(before).filter(x => x.ticketStatus !== 'Voided');
  if (!t.length) { b.voidNote = `(no open tickets; bookingStatus ${before.res.bookingStatus})`; console.log(b.key, b.pnr, 'no open tickets'); continue; }
  const v = await L.voidTickets({ ...L.idOf(b), surName: b.surName, voidTickets: t.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
  const after = await retr(b);
  const vs = (v.res?.voidedTickets || []).map(x => x.ticketStatus);
  b.voided = v.status === 200 && v.res?.voided === true; b.voidCid = v.correlationId;
  b.voidNote = b.voided ? `(Void 200, ${t.length} tickets; Void reports ${[...new Set(vs)].join('/')}; Retrieve after ${after.status})` : `(Void ${v.status} ${errOf(v).slice(0, 80)})`;
  b.bookingStatus = after.status === 200 ? after.res.bookingStatus : `Retrieve ${after.status} ${errOf(after).slice(0, 50)}`;
  b.tickets = (b.tickets || []).map(x => ({ ...x, s: b.voided ? 'Voided (Void 200)' : x.s }));
  note(b.key, `cleanup void ${v.status} (${v.correlationId})`);
  console.log(b.key, b.pnr, 'Void', v.status, b.voided ? 'OK' : errOf(v), 'tickets', t.length, 'after', after.status);
}
save(); console.log('cleanup done');
