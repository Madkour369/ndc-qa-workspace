// TC-CAPCHECK-RIYADHAIR-POS-02: V2 Search only (no booking). Confirms whether RiyadhAir/KSA on the run host returns
// multi-city itineraries and connecting (numberOfStops > 0) journeys. Masked evidence + summary.
import fs from 'node:fs';
import path from 'node:path';
import { search, setCase, mask, dplus, paxArray, BASE, SUPPLIER, SELECTOR, TODAY, ENV_TAG } from './lib.mjs';

const OUT = process.env.NDC_EVIDENCE || path.resolve(`../evidence/${SUPPLIER.toLowerCase()}-${ENV_TAG}/capcheck2`);
fs.mkdirSync(OUT, { recursive: true });
setCase('TC-CAPCHECK-RIYADHAIR-POS-02');

const plan = [
  { label: 'multi-city', legs: [['RUH', 'JED', 30], ['JED', 'CAI', 33]] },
  { label: 'multi-city', legs: [['RUH', 'DXB', 30], ['DXB', 'CAI', 33]] },
  { label: 'connecting?', legs: [['JED', 'CAI', 30]] },
  { label: 'connecting?', legs: [['JED', 'DXB', 30]] },
  { label: 'connecting?', legs: [['DMM', 'LHR', 30]] },
  { label: 'connecting?', legs: [['DMM', 'CAI', 30]] },
  { label: 'connecting?', legs: [['JED', 'LHR', 30]] },
  { label: 'connecting?', legs: [['CAI', 'JED', 30]] },
];
export function describe(res) {
  const offers = res?.offers || []; const J = res?.journeys || {}; const S = res?.flightSegments || {};
  return offers.map(o => (o.offerJourneys || []).map(id => {
    const j = J[id] || {}; const segs = (j.segmentRefIds || []).map(s => S[s] || {});
    return { od: `${j.origin}-${j.destination}`, stops: j.numberOfStops, via: segs.slice(0, -1).map(s => s.destination).join('/'), flights: segs.map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber}`).join('+'), dep: segs[0]?.departureDateTime };
  }));
}
const rows = []; let n = 0;
console.log(`host=${BASE} supplier=${SUPPLIER} selector=${SELECTOR} runDate=${TODAY.toISOString().slice(0, 10)}`);
for (const p of plan) {
  const criteria = p.legs.map(([o, d, k]) => ({ origin: o, destination: d, date: dplus(k) }));
  const r = await search({ searchCriteria: criteria, passengers: paxArray({ ADT: 1 }), applyUpselling: false, isDebug: false }, { timeoutMs: 120000 });
  const off = describe(r.res);
  const journeysPerOffer = [...new Set(off.map(x => x.length))];
  const stopsSeen = [...new Set(off.flat().map(x => x.stops))];
  const vias = [...new Set(off.flat().filter(x => x.stops > 0).map(x => x.via))];
  const name = p.legs.map(l => `${l[0]}-${l[1]}`).join('+');
  const err = r.status !== 200 ? JSON.stringify(mask(r.res)).slice(0, 200) : '';
  const row = { n: ++n, label: p.label, itinerary: name, status: r.status, ms: r.ms, offers: off.length, journeysPerOffer, stopsSeen, vias, example: off.find(x => x.some(j => j.stops > 0)) || off[0] || null, correlationId: r.correlationId, error: err };
  rows.push(row);
  const f = `${String(n).padStart(2, '0')}_Search_${name}`;
  fs.writeFileSync(path.join(OUT, f + '_request.json'), JSON.stringify(mask({ method: r.method, route: r.route, headers: r.reqHeaders, correlationId: r.correlationId, body: r.req }), null, 2));
  fs.writeFileSync(path.join(OUT, f + '_response.json'), JSON.stringify(mask({ status: r.status, ms: r.ms, correlationId: r.correlationId, body: r.res }), null, 2));
  console.log(`${p.label.padEnd(12)} ${name.padEnd(16)} HTTP ${r.status} ${String(r.ms).padStart(6)}ms offers=${off.length} journeys/offer=${journeysPerOffer} stops=${stopsSeen} via=${vias.join(',')} ${err}`);
  if (row.example) console.log('             e.g. ' + row.example.map(j => `${j.od} ${j.flights} stops=${j.stops} ${j.dep}`).join(' | '));
}
fs.writeFileSync(path.join(OUT, '00_capcheck2_summary.json'), JSON.stringify(mask({ host: BASE, supplier: SUPPLIER, selector: SELECTOR, rows }), null, 2));
