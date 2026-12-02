import * as L from './lib.mjs';
const r = await L.search({searchCriteria:[{origin:'DXB',destination:'MCT',date:L.dplus(30)}],passengers:[{passengerTypeCode:'ADT',count:1}],applyUpselling:false,isDebug:false});
const sr=r.res;
console.log('segDetails sample', JSON.stringify(sr.offers[0].passengerFareBreakdown[0].segmentDetails));
console.log('journeys', JSON.stringify(Object.values(sr.journeys)[0]));
console.log('flightSegments', JSON.stringify(Object.values(sr.flightSegments)[0]).slice(0,500));
const rows=sr.offers.map((o,i)=>{const sd=o.passengerFareBreakdown[0].segmentDetails[0]; return i+': '+JSON.stringify(sd)+' canHold='+o.canBeHeld+' total='+o.priceDetails?.totalAmount+' j='+o.offerJourneys.join(',')}); console.log(rows.join('\n'));
