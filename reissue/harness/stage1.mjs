import * as L from './lib.mjs';
const st = L.loadState();
const plan = [
  ['B',  {pax:{ADT:1}, origin:'MCT', destination:'DXB', date:L.dplus(30)}],
  ['C',  {pax:{ADT:1,CHD:1,INF:1}, date:L.dplus(30)}],
  ['D',  {pax:{ADT:1,CHD:1}, date:L.dplus(30)}],
  ['E',  {pax:{ADT:1,INF:1}, date:L.dplus(30)}],
  ['F',  {pax:{ADT:2}, date:L.dplus(30)}],
  ['G',  {pax:{ADT:5,CHD:2,INF:2}, date:L.dplus(30)}],
  ['H',  {pax:{ADT:1}, date:L.dplus(30), cabin:'BUSINESS'}],
  ['V',  {pax:{ADT:1}, date:L.dplus(30)}],
];
for (const [key,p] of plan) {
  if (st.bookings[key]) { console.log(key,'exists'); continue; }
  L.setCase('ARRANGE-'+key);
  const b = await L.arrange({ ...p, mode:'Book', tag:key });
  console.log(key, b.ok, b.fail||'', b.pnr||'', (b.tickets||[]).length+' tickets', b.steps[Object.keys(b.steps).pop()]?.status);
  if (!b.ok) { const last=Object.values(b.steps).pop(); console.log('  ', JSON.stringify(last?.res).slice(0,400)); }
  else L.saveBooking(st,key,b);
  L.saveState(st);
}
