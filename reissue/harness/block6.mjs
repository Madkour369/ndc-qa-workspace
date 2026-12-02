import * as L from './lib.mjs';
const st = L.loadState();
for (const key of ['A','C','D','E','F','G','H','HOLD2']) {
  const b = st.bookings[key]; L.setCase('CLEANUP-'+key);
  const v = await L.voidTickets({ ...L.idOf(b), surName: b.surName });   // voidTickets omitted: voids the whole order (the only variant that works on reissued PNRs)
  const r = await L.retrieve({ ...L.idOf(b), surName: b.surName });
  const voided = v.status === 200 && v.res?.voided === true;
  const orderCanceled = r.status === 409 && JSON.stringify(r.res).includes('Order Canceled');
  b.rec.voided = voided && orderCanceled;
  b.rec.finalStatus = voided && orderCanceled ? 'Voided' : `Void HTTP ${v.status} voided=${v.res?.voided}; Retrieve ${r.status} ${r.status===200 ? 'bookingStatus '+r.res.bookingStatus : ''}`;
  b.rec.tickets = (v.res?.voidedTickets || []).map(t => `${t.ticketNumber}(${t.ticketStatus})`);
  b.rec.bookingStatus = r.status === 409 ? 'Retrieve 409 Order Canceled' : r.res?.bookingStatus; b.rec.voidCid = v.correlationId;
  console.log(key, b.pnr, 'Void', v.status, v.res?.voided, 'tickets', b.rec.tickets.join(','), '| retrieve', r.status, '=>', b.rec.finalStatus);
  if (v.status !== 200) console.log('   ', JSON.stringify(v.res).slice(0,300));
  st.bookings[key] = b; L.saveState(st);
}
