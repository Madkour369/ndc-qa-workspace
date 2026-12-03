// Capability probe for the TC-LIFE suite (no PNR is created): Search -> FareConfirm -> AddPassengerDetails ->
// GetAncillary -> SeatMap/Seat -> FareCheck. Prints shapes and counts only (never names, tokens or ticket numbers).
import { L, MAIN, ECO, pick, errOf, crit } from './cfg.mjs';
L.setCase('LIFE-PROBE');
const s = await L.search({ searchCriteria: [crit(MAIN.o, MAIN.d, 31)], passengers: L.paxArray({ ADT: 1 }), applyUpselling: false, isDebug: false });
const offers = pick(s.res, { cabin: ECO });
console.log('search', s.status, 'eco offers', offers.length, 'canBeHeld', [...new Set((s.res?.offers || []).map(o => o.canBeHeld))]);
const fams = {}; for (const o of offers) { const f = s.res.priceClasses?.[o.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName; fams[f] = (fams[f] || 0) + 1; } console.log('families', fams);
const offer = offers.find(o => /Smart/.test(s.res.priceClasses?.[o.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName)) || offers[0];
const fc = await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId });
console.log('fareConfirm', fc.status, errOf(fc));
const pp = L.buildPax({ ADT: 1 });
const ap = await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList });
console.log('addPax', ap.status, errOf(ap), 'ids', !!ap.res?.responseId, !!ap.res?.offerId);
const ids = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId };
const ga = await L.call('POST', 'api/v2/Ancillary/GetAncillary', { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...ids, selectedBundles: null });
console.log('GetAncillary', ga.status, errOf(ga), 'cid', ga.correlationId);
if (ga.status === 200) {
  const r = ga.res; console.log(' keys', Object.keys(r).join(','), 'isFareCheckRequired', r.isFareCheckRequired, 'same ids', r.responseId === ids.responseId, r.offerId === ids.selectedOfferId);
  for (const [k, v] of Object.entries(r.segmentsAncillariesDetails || {})) console.log(' seg', k, v.length, 'items:', v.slice(0, 40).map(d => `${d.ancillaryCategory}:${d.code}:${d.price?.amount ?? d.prices?.[0]?.amount ?? '?'}${d.price?.currency ?? ''}:${d.availableCount ?? '-'}`).join(' '));
  for (const [k, v] of Object.entries(r.journeysAncillariesDetails || {})) console.log(' jny', k, v.length, 'items:', v.slice(0, 40).map(d => `${d.ancillaryCategory}:${d.code}:${d.price?.amount ?? '?'}`).join(' '));
  for (const [k, p] of Object.entries(r.passengersAncillariesAvailabilty || {})) console.log(' pax', k, p.passengerTypeCode, 'seg', JSON.stringify(p.segmentAncillariesAvailability).slice(0, 300), 'jny', JSON.stringify(p.journeyAncillariesAvailability).slice(0, 200));
  console.log(' sample detail', JSON.stringify(Object.values(r.segmentsAncillariesDetails || r.journeysAncillariesDetails || {})[0]?.[0]).slice(0, 500));
}
const sm = await L.call('POST', 'api/v2/SeatMap/Seat', { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...ids, selectedBundles: null });
console.log('SeatMap/Seat', sm.status, errOf(sm), 'cid', sm.correlationId);
if (sm.status === 200) {
  const r = sm.res; console.log(' keys', Object.keys(r).join(','));
  for (const [k, m] of Object.entries(r.seatMapDetails || {})) {
    const cells = (m.rows || []).flatMap(x => x.cells || []).filter(c => c.cellCategory === 'Seat');
    const av = {}; for (const c of cells) { const a = c.cellDetails?.cellAvailability; av[a] = (av[a] || 0) + 1; }
    console.log(' seg', k, 'seats', cells.length, JSON.stringify(av), 'sample', JSON.stringify(cells.find(c => /^Available/.test(c.cellDetails?.cellAvailability || ''))?.cellDetails).slice(0, 600));
  }
  console.log(' paxDetails', JSON.stringify(r.passengersDetails).slice(0, 300));
}
console.log('probe done (no PNR created)');
