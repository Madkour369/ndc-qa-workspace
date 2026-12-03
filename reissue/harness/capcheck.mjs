// TC-CAPCHECK-RIYADHAIR-POS-01: V2 Search only (no FareConfirm, no booking) to find RiyadhAir/KSA routes on ne9
// that return offers. Writes masked request/response evidence and a summary; prints a route table.
import fs from 'node:fs';
import path from 'node:path';
import { search, setCase, mask, dplus, paxArray, cabinOf, rbdOf, BASE, SUPPLIER, SELECTOR, TODAY, ENV_TAG } from './lib.mjs';

const OUT = process.env.NDC_EVIDENCE || path.resolve(`../evidence/${SUPPLIER.toLowerCase()}-${ENV_TAG}/capcheck`);
fs.mkdirSync(OUT, { recursive: true });
setCase('TC-CAPCHECK-RIYADHAIR-POS-01');

const D = 30;
const plan = [
  { o: 'RUH', d: 'CAI' }, { o: 'RUH', d: 'JED' }, { o: 'RUH', d: 'DXB' },
  { o: 'JED', d: 'RUH' }, { o: 'CAI', d: 'RUH' }, { o: 'RUH', d: 'LHR' },
];
const rows = [];
let n = 0;
async function probe(o, d, pax = { ADT: 1 }, ret = false, label = '') {
  const criteria = [{ origin: o, destination: d, date: dplus(D) }];
  if (ret) criteria.push({ origin: d, destination: o, date: dplus(D + 7) });
  const r = await search({ searchCriteria: criteria, passengers: paxArray(pax), applyUpselling: false, isDebug: false }, { timeoutMs: 120000 });
  const offers = r.res?.offers || [];
  const cabins = [...new Set(offers.map(cabinOf).filter(Boolean))];
  const rbds = [...new Set(offers.map(rbdOf).filter(Boolean))];
  const p = offers[0]?.priceDetails || offers[0]?.price || {};
  const err = r.status !== 200 ? (r.res?.errors?.[0]?.code || r.res?.errorCode || r.res?.code || '') + ' ' + String(r.res?.errors?.[0]?.message || r.res?.message || r.res?.title || (typeof r.res === 'string' ? (r.res.match(/<title>(.*?)<\/title>/i)?.[1] ? 'HTML: ' + r.res.match(/<title>(.*?)<\/title>/i)[1] : r.res) : '')).slice(0, 140) : '';
  const row = { n: ++n, route: `${o}-${d}${ret ? '-' + o : ''}`, pax: Object.entries(pax).map(([k, v]) => `${v}${k}`).join('+'), label, date: criteria[0].date.slice(0, 10),
    status: r.status, ms: r.ms, offers: offers.length, cabins: cabins.join('/'), rbds: rbds.slice(0, 8).join(','), firstTotal: p.totalAmount ?? '', currency: p.currency ?? '',
    canBeHeld: offers.some(x => x.canBeHeld === true), correlationId: r.correlationId, networkError: r.networkError, error: err.trim() };
  rows.push(row);
  const f = `${String(row.n).padStart(2, '0')}_Search_${row.route}_${row.pax}`;
  fs.writeFileSync(path.join(OUT, f + '_request.json'), JSON.stringify(mask({ method: r.method, route: r.route, headers: r.reqHeaders, correlationId: r.correlationId, body: r.req }), null, 2));
  fs.writeFileSync(path.join(OUT, f + '_response.json'), JSON.stringify(mask({ status: r.status, ms: r.ms, correlationId: r.correlationId, body: r.res }), null, 2));
  console.log(`${row.route.padEnd(12)} ${row.pax.padEnd(10)} HTTP ${row.status} ${String(row.ms).padStart(6)}ms offers=${row.offers} cabins=${row.cabins} ${row.firstTotal} ${row.currency} ${row.error}${row.networkError || ''}`);
  return row;
}

console.log(`host=${BASE} supplier=${SUPPLIER} selector=${SELECTOR} runDate=${TODAY.toISOString().slice(0, 10)} travel=D+${D}`);
for (const { o, d } of plan) await probe(o, d);
// Mixed passengers and round trip on the first route that returned offers (needed by the ADT+CHD+INF and trip-type cases).
const ok = rows.find(r => r.status === 200 && r.offers > 0);
if (ok) {
  const [o, d] = ok.route.split('-');
  await probe(o, d, { ADT: 1, CHD: 1, INF: 1 }, false, 'mixed pax');
  await probe(o, d, { ADT: 1 }, true, 'round trip');
}
fs.writeFileSync(path.join(OUT, '00_capcheck_summary.json'), JSON.stringify(mask({ host: BASE, supplier: SUPPLIER, selector: SELECTOR, runDate: TODAY.toISOString().slice(0, 10), rows }), null, 2));
