import * as L from './lib.mjs';
const st = L.loadState();
// Hold probe (once)
L.setCase('PROBE-HOLD');
const hb = await L.arrange({ pax:{ADT:1}, date:L.dplus(30), mode:'Hold', tag:'HOLD-PROBE' });
console.log('hold probe ok=',hb.ok,'fail=',hb.fail);
const hs = hb.steps.hold; if(hs) console.log('hold status',hs.status,'cid',hs.correlationId,JSON.stringify(hs.res).slice(0,300));
st.holdProbe = { ok: hb.ok, fail: hb.fail, status: hs?.status, cid: hs?.correlationId, body: hs ? L.mask(hs.res) : null };
if (hb.ok) L.saveBooking(st,'HOLD1',hb);
// Core booking
L.setCase('ARRANGE-A');
const a = await L.arrange({ pax:{ADT:1}, date:L.dplus(30), mode:'Book', tag:'A-1ADT-OW-Eco' });
console.log('A ok=',a.ok,a.fail,a.pnr,JSON.stringify(a.tickets?.map(t=>[t.ticketNumber,t.ticketStatus])));
if (a.ok) { L.saveBooking(st,'A',a); console.log('retrieve keys', Object.keys(a.steps.retrieve.res), 'status', a.steps.retrieve.res.bookingStatus); }
else console.log(JSON.stringify(a.steps).slice(0,600));
L.saveState(st);
