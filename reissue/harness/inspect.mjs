import * as L from './lib.mjs';
const st = L.loadState(); const fc = st.failCalls;
const amt=(m)=>m?.amount;
// BIZ-12
{ const c = fc['TC-RESHOP-BIZ-12'][0]; console.log('BIZ-12', c.route, c.status, c.correlationId, 'offers', c.res.offers.length);
  c.res.offers.forEach((o,i)=>{ const m=o.modifyPrice; const b=amt(m.baseDifference),t=amt(m.taxDifference),tw=amt(m.totalPayableWithoutPenalty); if(Math.abs(b+t-tw)>0.005) console.log(' offer',i,L.cabinOf(o)+L.rbdOf(o),'base',b,'tax',t,'sum',b+t,'totalWithoutPenalty',tw,'penalty',amt(m.penalty),'totalPayable',amt(m.totalPayable), 'pax:', m.passengerFareBreakdown.map(p=>`${p.passengerTypeCode}x${p.passengerQuantity} base ${amt(p.paxBaseAmount)} tax ${amt(p.paxTotalTaxAmount)} total ${amt(p.paxTotalAmount)}`).join(' | ')); }); }
for (const id of ['TC-RESHOP-NEG-10','TC-RESHOP-BND-02','TC-RESHOP-VAL-07','TC-RESHOP-BIZ-03']) { const c = fc[id][0]; console.log(id, c.route, c.status, c.correlationId, 'req', JSON.stringify(c.req).slice(0,260), 'offers', c.res?.offers?.length, 'journeysPerOffer', c.res?.offers?.slice(0,2).map(o=>o.offerJourneys.length)); 
  if (c.res?.offers?.length) { const o=c.res.offers[0]; console.log('  first offer journeys', o.offerJourneys.map(j=>{const jj=c.res.journeys[j]; return jj.origin+'-'+jj.destination+' '+c.res.flightSegments[jj.segmentRefIds[0]].departureDateTime}).join(' ; ')); } }
{ const e = fc['TC-RESHOP-BIZ-09']; console.log('BIZ-09 calls', e.map(c=>c.route+' '+c.status)); }
console.log('calls kept for', Object.keys(fc).join(', '));
