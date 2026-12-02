import * as L from './lib.mjs';
for (const [o,d,dt] of [['DXB','MCT',30],['MCT','DXB',30],['DXB','MCT',37],['MCT','DXB',37]]) {
  const r = await L.search({searchCriteria:[{origin:o,destination:d,date:L.dplus(dt)}],passengers:[{passengerTypeCode:'ADT',count:1}],applyUpselling:false,isDebug:false});
  console.log(o,d,'D+'+dt,r.status,'offers',r.res?.offers?.length,'ms',r.ms,'cid',r.correlationId,'respCid',r.respCorrelationId);
  if(r.status!==200) console.log(JSON.stringify(r.res).slice(0,300));
  if(o==='DXB'&&dt===30&&r.res?.offers){ const of=r.res.offers[0]; console.log(Object.keys(of)); console.log(JSON.stringify(of).slice(0,900));
    console.log('priceClass sample', JSON.stringify(Object.entries(r.res.priceClasses||{}).slice(0,2)).slice(0,900));
    const sum=r.res.offers.map(x=>{const pc=x.passengerFareBreakdown?.[0]; return JSON.stringify(pc).slice(0,0)}); }
}
