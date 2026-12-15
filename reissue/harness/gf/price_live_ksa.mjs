// Gulf Air ne6, credentialsSelector KSA only: live pricing samples for the price audit (2026-12-15).
// Part 1: Search for several passenger mixes / routes / trip types + FareConfirm on one Economy and one Business offer (no PNR).
// Part 2: one 2 ADT + 1 CHD + 1 INF round trip: Search -> FareConfirm -> AddPassengerDetails -> Book -> Retrieve -> Reshop -> Reprice
//         (no Exchange) -> Void -> Retrieve. Raw staging payloads, only credentials redacted (lib.mask).
// usage: . gf_env.sh; NDC_SELECTOR=KSA node --import ./ksa_only_guard.mjs price_live_ksa.mjs <outDir>
import fs from 'node:fs'; import path from 'node:path';
const OUT = path.resolve(process.argv[2]); fs.mkdirSync(OUT, { recursive: true });
process.env.NDC_LOG = path.join(OUT, '_calls.jsonl');
const L = await import('../lib.mjs');
if (L.SELECTOR !== 'KSA') throw new Error('KSA only');
let n = 0; const rows = [];
const save = (sub, rec, label) => {
  const dir = path.join(OUT, sub); fs.mkdirSync(dir, { recursive: true }); n++;
  const file = `${String(rows.filter(r => r.sub === sub).length + 1).padStart(2, '0')}_${label}_req_res.json`; const m = L.mask(rec);
  fs.writeFileSync(path.join(dir, file), JSON.stringify({ endpoint: `${rec.method} ${rec.route}`, environment: L.BASE, supplier: rec.req?.supplier, credentialsSelector: rec.req?.credentialsSelector, executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, httpStatus: rec.status, request: { body: m.req }, response: m.res, note: 'Raw staging payload. Only credentials are redacted.' }, null, 2));
  rows.push({ sub, file, status: rec.status, cid: rec.correlationId, ms: rec.ms, at: rec.at }); console.log(`${sub}/${file} HTTP ${rec.status} ${rec.ms}ms ${rec.correlationId}`); return rec;
};
const D = L.dplus; const leg = (o, d, dt) => ({ origin: o, destination: d, date: dt });
const cab = (o) => L.cabinOf(o);
const SAMPLES = [
  ['S01_1ADT_DXB-BAH_OW', { ADT: 1 }, [leg('DXB', 'BAH', D(30))]],
  ['S02_2ADT_DXB-BAH_OW', { ADT: 2 }, [leg('DXB', 'BAH', D(30))]],
  ['S03_1ADT1CHD_DXB-BAH_OW', { ADT: 1, CHD: 1 }, [leg('DXB', 'BAH', D(30))]],
  ['S04_1ADT1INF_DXB-BAH_OW', { ADT: 1, INF: 1 }, [leg('DXB', 'BAH', D(30))]],
  ['S05_2ADT1CHD1INF_DXB-BAH_OW', { ADT: 2, CHD: 1, INF: 1 }, [leg('DXB', 'BAH', D(30))]],
  ['S06_3ADT2CHD1INF_RUH-BAH_OW', { ADT: 3, CHD: 2, INF: 1 }, [leg('RUH', 'BAH', D(31))]],
  ['S07_2ADT1CHD_DXB-BAH_RT', { ADT: 2, CHD: 1 }, [leg('DXB', 'BAH', D(30)), leg('BAH', 'DXB', D(36))]],
  ['S08_1ADT_DXB-CAI_Connecting', { ADT: 1 }, [leg('DXB', 'CAI', D(30))]],
  ['S09_1ADT1CHD1INF_RUH-BAH_RT', { ADT: 1, CHD: 1, INF: 1 }, [leg('RUH', 'BAH', D(32)), leg('BAH', 'RUH', D(38))]],
];
const PART = process.env.PRICE_PART || 'all'; // all | 2
for (const [name, pax, crit] of (PART === '2' ? [] : SAMPLES)) {
  const s = save(name, await L.search({ searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search');
  if (s.status !== 200) continue;
  const gf = (s.res.offers || []).filter(o => Object.values(s.res.flightSegments || {}).length);
  for (const want of [/^ECONOMY/i, /^BUSINESS/i]) {
    const o = gf.find(x => want.test(cab(x))); if (!o) continue;
    save(name, await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: o.offerId }), `FareConfirm_${cab(o)}`);
  }
}
// Part 2: mixed round-trip booking chain
{
  const sub = process.env.PRICE_B_SUB || 'B01_2ADT1CHD1INF_DXB-BAH_RT_BookChain'; const pax = { ADT: 2, CHD: 1, INF: 1 };
  const s = save(sub, await L.search({ searchCriteria: [leg('DXB', 'BAH', D(30)), leg('BAH', 'DXB', D(36))], passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search');
  const o = s.res?.offers?.find(x => /^ECONOMY/i.test(cab(x))) || s.res?.offers?.[0];
  const fc = o && save(sub, await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: o.offerId }), 'FareConfirm');
  if (fc?.status === 200) {
    const pp = L.buildPax(pax, 'QA'); for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }
    const ap = save(sub, await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), 'AddPassengerDetails');
    if (ap.status === 200) fs.writeFileSync(path.join(OUT, '_book_inflight.json'), JSON.stringify({ sub, startedAtUtc: new Date().toISOString(), surName: pp.surName, addPaxCid: ap.correlationId }, null, 1));
    const b = ap.status === 200 && save(sub, await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), 'Book');
    if (b?.status === 200 && b.res?.pnr) {
      const id = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? '', bookingToken: b.res.bookingToken, surName: pp.surName };
      fs.writeFileSync(path.join(OUT, '_pnr.json'), JSON.stringify({ pnr: id.pnr, voided: false }, null, 1));
      const r = save(sub, await L.retrieve(id), 'Retrieve');
      const rs = save(sub, await L.reshop({ ...L.idOf(id), searchCriteria: [leg('DXB', 'BAH', D(37)), leg('BAH', 'DXB', D(40))], passengers: L.paxArray(pax) }), 'Reshop');
      if (rs.status === 200 && rs.res?.offers?.length) save(sub, await L.reprice({ responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }), 'Reprice');
      const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided');
      const v = save(sub, await L.voidTickets({ ...id, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }), 'Void');
      const r2 = save(sub, await L.retrieve(id), 'Retrieve_AfterVoid');
      fs.writeFileSync(path.join(OUT, '_pnr.json'), JSON.stringify({ pnr: id.pnr, voided: v.status === 200, voidCid: v.correlationId, retrieveAfter: r2.status }, null, 1));
    }
  }
}
fs.writeFileSync(path.join(OUT, PART === '2' ? '_live_rows_part2.json' : '_live_rows.json'), JSON.stringify(rows, null, 1));
console.log('calls', n);
