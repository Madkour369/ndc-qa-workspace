// Gulf Air ne6 capability probe: which selector/route/mode yields a ticketed or held PNR.
const L = await import('../lib.mjs');
const [sel, o, d, mode = 'Book'] = process.argv.slice(2);
const post = (route, body) => L.call('POST', route, { supplier: 'GulfAir', credentialsSelector: sel, ...body });
const err = (r) => JSON.stringify(r.res?.Context || r.res?.context || r.res?.errorMessage || '').slice(0, 220);
const s = await post('api/v2/FlightSearch/Search', { searchCriteria: [{ origin: o, destination: d, date: L.dplus(30) }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false });
console.log('Search', s.status, s.correlationId, s.res?.offers?.length);
const offs = (s.res?.offers || []).filter(x => /ECONOMY/i.test(L.cabinOf(x)) && x.offerJourneys?.length === 1);
const segs = (x) => x.offerJourneys.map(j => s.res.journeys[j]).flatMap(j => j.segmentRefIds.map(id => s.res.flightSegments[id]));
const off = offs.find(x => segs(x).length === 1 && segs(x).every(g => g.marketingCarrierCode === 'GF')) || offs[0];
console.log('offer', off?.priceDetails?.totalAmount, segs(off).map(g => g.marketingCarrierCode + g.marketingFlightNumber + ' ' + g.origin + g.destination).join('|'), 'canBeHeld', off?.canBeHeld);
const fc = await post('api/v2/FlightSearch/FareConfirm', { responseId: s.res.responseId, selectedOfferId: off.offerId });
console.log('FareConfirm', fc.status, fc.correlationId, err(fc));
const pp = L.buildPax({ ADT: 1 });
const ap = await post('api/v2/Passenger/AddPassengerDetails', { responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList });
console.log('AddPax', ap.status, ap.correlationId, err(ap));
const b = await post(`api/v2/FlightBooking/${mode}`, { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null });
console.log(mode, b.status, b.correlationId, b.res?.pnr, b.res?.gdsPNR, b.res?.bookingStatus, err(b), 'tickets', JSON.stringify(b.res?.tickets || {}).slice(0, 200));
if (b.res?.pnr) { const fs = await import('node:fs'); fs.appendFileSync(process.env.HOME + '/.ndc/gf_probe_pnrs.jsonl', JSON.stringify({ sel, mode, pnr: b.res.pnr, gdsPNR: b.res.gdsPNR, bookingToken: b.res.bookingToken, surName: pp.surName, at: new Date().toISOString() }) + '\n'); }
