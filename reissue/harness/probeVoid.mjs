import * as L from './lib.mjs';
const st = L.loadState(); const B = st.bookings.B;
console.log('B known tickets history:', JSON.stringify(B.rec.tickets), 'initial', JSON.stringify(B.tickets?.map(t=>t.ticketNumber)));
const r = await L.retrieve({...L.idOf(B), surName:B.surName});
const cur = L.tickets(r.res); console.log('current', JSON.stringify(cur));
// variant: omit voidTickets entirely
const v1 = await L.voidTickets({...L.idOf(B), surName:B.surName});
console.log('V-omit', v1.status, JSON.stringify(v1.res).slice(0,400), v1.correlationId);
if (v1.status!==200) {
  const v2 = await L.voidTickets({...L.idOf(B), surName:B.surName, voidTickets: []});
  console.log('V-empty', v2.status, JSON.stringify(v2.res).slice(0,400), v2.correlationId);
}
const r2 = await L.retrieve({...L.idOf(B), surName:B.surName}); console.log('after', r2.status, JSON.stringify(L.tickets(r2.res)), r2.res.bookingStatus||JSON.stringify(r2.res.Context||''));
