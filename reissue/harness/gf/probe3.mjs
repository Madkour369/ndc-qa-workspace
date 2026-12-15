const L = await import('../lib.mjs');
for (const [o, d] of [['DXB','CAI'],['BAH','DXB'],['AUH','BAH'],['BAH','AUH'],['DXB','LHR'],['DOH','BAH'],['DXB','BAH']]) {
  const s = await L.search({ searchCriteria: [{ origin: o, destination: d, date: L.dplus(30) }], passengers: [{ passengerTypeCode: 'ADT', count: 2 },{ passengerTypeCode: 'CHD', count: 1 },{ passengerTypeCode: 'INF', count: 1 }], applyUpselling: false, isDebug: false });
  const offs = s.res?.offers || []; const fam = (x) => s.res.priceClasses?.[x.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName;
  const segn = (x) => x.offerJourneys.map(j => s.res.journeys[j]).flatMap(j => j.segmentRefIds).length;
  console.log(o, d, s.status, offs.length, [...new Set(offs.map(x => `${L.cabinOf(x)}/${fam(x)}/${segn(x)}seg`))].join(', ').slice(0, 300), offs[0]?.priceDetails?.totalAmount?.currency);
}
