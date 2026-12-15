// Gulf Air ne6, credentialsSelector KSA only: one live mixed-passenger reissue that changes the taxes (2026-12-15).
// 2 ADT + 1 CHD + 1 INF DXB-BAH D+30 Economy -> Reshop DXB-BAH D+37 -> first BUSINESS offer (upgrade: YQ changes)
// -> Reprice -> Exchange -> Retrieve after -> Void attempt (reissued tickets may not be voidable: GF-BUG-07) -> Retrieve.
// usage: . gf_env.sh; NDC_SELECTOR=KSA node --import ./ksa_only_guard.mjs tax_live_ksa.mjs <outDir>
import fs from 'node:fs'; import path from 'node:path';
const OUT = path.resolve(process.argv[2]); fs.mkdirSync(OUT, { recursive: true });
process.env.NDC_LOG = path.join(OUT, '_calls.jsonl');
const L = await import('../lib.mjs');
if (L.SELECTOR !== 'KSA') throw new Error('KSA only');
const sub = 'T01_2ADT1CHD1INF_DXB-BAH_Upgrade_Exchange'; const pax = { ADT: 2, CHD: 1, INF: 1 }; let i = 0;
const save = (rec, label) => {
  const dir = path.join(OUT, sub); fs.mkdirSync(dir, { recursive: true }); i++;
  const file = `${String(i).padStart(2, '0')}_${label}_req_res.json`; const m = L.mask(rec);
  fs.writeFileSync(path.join(dir, file), JSON.stringify({ endpoint: `${rec.method} ${rec.route}`, environment: L.BASE, supplier: rec.req?.supplier, credentialsSelector: rec.req?.credentialsSelector, executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, httpStatus: rec.status, request: { body: m.req }, response: m.res, note: 'Raw staging payload. Only credentials are redacted.' }, null, 2));
  console.log(`${sub}/${file} HTTP ${rec.status} ${rec.ms}ms ${rec.correlationId}`); return rec;
};
const leg = (o, d, dt) => ({ origin: o, destination: d, date: dt }); const P = (x) => x?.amount;
const pnrFile = path.join(OUT, '_pnr.json'); const state = { case: sub };
const put = (o) => { Object.assign(state, o); fs.writeFileSync(pnrFile, JSON.stringify(state, null, 1)); };
const s = save(await L.search({ searchCriteria: [leg('DXB', 'BAH', L.dplus(30))], passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search');
const o = s.res?.offers?.find(x => /^ECONOMY/i.test(L.cabinOf(x))); if (!o) throw new Error('no economy offer');
const fc = save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: o.offerId }), 'FareConfirm'); if (fc.status !== 200) throw new Error('FareConfirm ' + fc.status);
const pp = L.buildPax(pax, 'QA'); for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }
const ap = save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), 'AddPassengerDetails'); if (ap.status !== 200) throw new Error('AddPax ' + ap.status);
put({ bookStartedAtUtc: new Date().toISOString(), surName: pp.surName });
const b = save(await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), 'Book');
if (b.status !== 200 || !b.res?.pnr) { put({ bookStatus: b.status, bookCid: b.correlationId }); throw new Error('Book ' + b.status); }
const id = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? '', bookingToken: b.res.bookingToken, surName: pp.surName };
put({ pnr: id.pnr, bookCid: b.correlationId, voided: false, exchanged: false });
const r0 = save(await L.retrieve(id), 'Retrieve_BeforeReissue');
const crit = [leg('DXB', 'BAH', L.dplus(37))];
const rs = save(await L.reshop({ ...L.idOf(id), searchCriteria: crit, passengers: L.paxArray(pax) }), 'Reshop');
const up = rs.res?.offers?.find(x => /^BUSINESS/i.test(L.cabinOf(x)));
let ex = null;
if (rs.status === 200 && up) {
  console.log(`chosen Reshop offer ${L.cabinOf(up)} pd ${P(up.priceDetails?.totalAmount)}/${P(up.priceDetails?.totalBaseAmount)}/${P(up.priceDetails?.totalTaxAmount)} mp base ${P(up.modifyPrice?.baseDifference)} tax ${P(up.modifyPrice?.taxDifference)} pen ${P(up.modifyPrice?.penalty)} payable ${P(up.modifyPrice?.totalPayable)}`);
  const rp = save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: up.offerId }), 'Reprice');
  if (rp.status === 200) {
    ex = save(await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }), 'Exchange');
    if (ex.res?.bookingToken) id.bookingToken = ex.res.bookingToken;
    put({ exchanged: ex.status === 200, exchangeCid: ex.correlationId });
    save(await L.retrieve(id), 'Retrieve_AfterExchange');
    save(await L.search({ searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search_NewDate_Reference');
  }
}
// cleanup: void every open ticket of the current booking
const rc = save(await L.retrieve(id), 'Retrieve_BeforeVoid');
const open = L.tickets(rc.res).filter(x => x.ticketStatus !== 'Voided');
const v = save(await L.voidTickets({ ...id, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }), 'Void');
const r2 = save(await L.retrieve(id), 'Retrieve_AfterVoid');
put({ voided: v.status === 200 && v.res?.voided === true, voidCid: v.correlationId, voidStatus: v.status, retrieveAfter: r2.status, endedAtUtc: new Date().toISOString() });
console.log(JSON.stringify(state));
