// AirCairo (SM) retest of the 12 Notion AC-BUG items on the ne4 Container App (2026-12-13).
// One fresh PNR chain per bug from 01_Search; raw evidence, credentials redacted only (lib.mask). Every PNR is voided at the end of its case.
// usage: NDC_API_KEY=... NDC_BASE=<ne4 container> NDC_SUPPLIER=AirCairo NDC_SELECTOR=EGY node retest_ne4c.mjs <1..12|void>[,..] [outRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2];
const ROOT = path.resolve(process.argv[3] || '../../../retests/aircairo_notion_retest_ne4c_2026-12-13');
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', 'ac_ne4c_retest_state.json');
const L = await import('../lib.mjs');
const RUN_DATE = new Date().toISOString().slice(0, 10);
// 2026-12-15: AC-BUG-05 also grades taxDifference = max(0, new tax - original tax); AC-BUG-10 adds an in-order control Reshop (informational).
const st = L.loadState(); st.bookings ||= {};
const O = 'CAI', D = 'JED';
const post = (route, body) => L.call('POST', route, { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...body });

const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const errOf = (r) => { const b = r?.res || {}; return [b.errorCode ?? b.ErrorCode, b.errorMessage ?? b.ErrorMessage, ...(b.context || b.Context || []).map(c => `${c.name ?? c.Name}: ${c.value ?? c.Value}`)].filter(Boolean).join(' | ').slice(0, 260); };
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const fam = (res, o) => res?.priceClasses?.[o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName || '';

const T = {
  1: 'Every Exchange returns 409 NDC-INT-BYP-A0005 "The offer has been expired" seconds after a 200 Reprice',
  2: 'Error responses return the raw supplier request/response (OriginalSupplierRequest/Response) including the TPConnects security header',
  3: 'Passenger types/counts that do not match the booking are accepted (200, priced)',
  4: 'Offers have no fare-family data: priceClasses and baggageDetails empty, priceClassRefId and baggageDetailsRefId null',
  5: 'Offer priceDetails show the change charge as the base fare; baseDifference 0 and taxDifference = re-collected tax',
  6: 'An EGY-selector booking is reported changeable under other credentialsSelectors (UAE, KSA, USA)',
  7: 'Booking with a seat or paid baggage/meal fails: 409 "UNABLE TO CREATE PAYMENT SOLUTION - REFER TO DISPATCH REPORT"',
  8: 'Change penalty split evenly over every passenger, infants included; passengers listed one by one with quantity 1',
  9: "responseId of one Reshop accepted with an offerId from another booking's Reshop",
  10: 'Round trip: outbound moved after the inbound is accepted and priced; both-leg Reshop returns 200 with 0 offers',
  11: 'Unknown airport code (ZZZ/XXX) returns a supplier 409 instead of a 400 validation error',
  12: 'gdsPNR is not required',
};
const ID = (n) => `AC-BUG-${String(n).padStart(2, '0')}`;

class Ev {
  constructor(n) { this.n0 = n; this.id = ID(n); this.dir = path.join(ROOT, this.id); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; this.pnrs = []; }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${label || ep}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: L.SUPPLIER, credentialsSelector: rec.req?.credentialsSelector ?? L.SELECTOR,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: rec.correlationId, 'x-api-key': '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken, agency/agent ids).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, status: rec.status, cid: rec.correlationId, file, at: rec.at, ms: rec.ms });
    console.log(`  ${file} HTTP ${rec.status} cid ${rec.correlationId}${rec.status >= 400 ? ' ' + errOf(rec).slice(0, 200) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log('  >', s); }
  finish(verdict, summary) {
    const md = [`# ${this.id} - ${T[this.n0]}`, '', `- Retest date: ${RUN_DATE}, environment ne4 Container App (${L.BASE}), supplier ${L.SUPPLIER}, selector ${L.SELECTOR}`,
      `- **Verdict: ${verdict}**`, `- ${summary}`, `- PNRs: ${this.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided' : 'STILL ACTIVE'})`).join(', ') || 'none'}`, '',
      '## Chain', '', '| # | Step | Endpoint | HTTP | Correlation ID | File |', '|---|---|---|---|---|---|',
      ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.cid} | ${r.file} |`), '', '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ id: this.id, title: T[this.n0], env: L.BASE, date: RUN_DATE, verdict, summary, pnrs: this.pnrs.map(({ retrieve0, bookingToken, ...p }) => p), rows: this.rows, obs: this.obs }, null, 1));
    console.log(`VERDICT ${this.id}: ${verdict} :: ${summary}`);
  }
}

// Search -> FareConfirm -> AddPassengerDetails -> [GetAncillary] -> [SeatMap] -> [FareCheck] -> Book -> Retrieve
async function book(ev, { pax = { ADT: 1 }, journeys = [[O, D, L.dplus(30)]], label = '', seat = false, anc = false } = {}) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await L.search({ searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), `${label}Search`);
  if (s.status !== 200 || !s.res?.offers?.length) { ev.note(`${label}Search failed: ${t(s)}`); return { blocked: `Search ${t(s)}` }; }
  const own = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'SM') && /^ECONOMY/i.test(L.cabinOf(o)));
  const direct = own.filter(o => segsOf(s.res, o).length === journeys.length);
  const offer = (direct.length ? direct : own.length ? own : s.res.offers)[0];
  ev.note(`${label}booked offer ${nm(offer.priceDetails?.totalAmount)} ${L.cabinOf(offer)} ${L.rbdOf(offer)} ${fam(s.res, offer)}: ${itin(s.res, offer)}`);
  const fc = ev.save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }), `${label}FareConfirm`); if (fc.status !== 200) return { blocked: `FareConfirm ${t(fc)}` };
  const pp = L.buildPax(pax, pax.INF ? 'QA' : 'Automation'); // AirCairo: adult+infant with the same surname must stay <= 57 chars
  if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') p.name.first = 'Jo';
  const ap = ev.save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), `${label}AddPassengerDetails`); if (ap.status !== 200) return { blocked: `AddPassengerDetails ${t(ap)}` };
  let ids = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId }; let fcReq = false; const extra = {};
  if (anc) {
    const ga = ev.save(await post('api/v2/Ancillary/GetAncillary', { ...ids, selectedBundles: null }), `${label}GetAncillary`); if (ga.status !== 200) return { blocked: `GetAncillary ${t(ga)}` };
    const ch = chooseAncillaries(ga.res); if (!ch) return { blocked: 'GetAncillary 200 but no Baggage or Meal ancillary offered' };
    extra.anc = ch; ids = { responseId: ga.res.responseId || ids.responseId, selectedOfferId: ga.res.offerId || ids.selectedOfferId }; fcReq ||= !!ga.res.isFareCheckRequired;
    ev.note(`${label}ancillaries chosen: ${ch.picked.map(p => `${p.category}:${p.serviceCode} ${p.price}`).join(', ')}`);
  }
  if (seat) {
    const sm = ev.save(await post('api/v2/SeatMap/Seat', { ...ids, selectedBundles: null }), `${label}SeatMap`); if (sm.status !== 200) return { blocked: `SeatMap ${t(sm)}` };
    const ch = chooseSeats(sm.res); if (!ch) return { blocked: 'SeatMap 200 but no available seat' };
    extra.seat = ch; fcReq ||= !!sm.res.isFareCheckRequired;
    ev.note(`${label}seat chosen: ${ch.picked.map(p => `${p.cellCode} (${p.availability})`).join(', ')}`);
  }
  const sel = { passengersSelectedAncillaries: extra.anc?.sel ?? null, passengersSelectedSeats: extra.seat?.sel ?? null };
  if ((anc || seat) && fcReq) {
    const fk = ev.save(await post('api/v2/Ancillary/FareCheck', { ...ids, ...sel }), `${label}FareCheck`); if (fk.status !== 200) return { blocked: `FareCheck ${t(fk)}` };
    ids = { responseId: fk.res.responseId || ids.responseId, selectedOfferId: fk.res.selectedOffer?.offerId || fk.res.offerId || ids.selectedOfferId };
  }
  const b = ev.save(await L.book({ ...ids, selectedBundles: null, ...(anc || seat ? sel : {}) }), `${label}Book`);
  if (b.status !== 200 || !b.res?.pnr) { ev.note(`${label}Book failed: ${t(b)}`); return { blocked: `Book ${t(b)}`, bookCall: b }; }
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax, journeys, createdAt: new Date().toISOString(), voided: false, ado: ev.id, bookCid: b.correlationId };
  st.bookings[`${ev.id}#${bk.pnr}`] = bk; L.saveState(st); ev.pnrs.push(bk);
  ev.note(`${label}PNR ${bk.pnr} / gdsPNR ${bk.gdsPNR}`);
  const r = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), `${label}Retrieve`); bk.retrieve0 = r.res;
  return { bk, bookCall: b, extra };
}
const isAvail = (v) => typeof v === 'string' && v.startsWith('Available') && v !== 'AvailableAferReservation';
function chooseSeats(res) { // from rx/life.mjs
  const sel = {}; const picked = []; const bySeg = {};
  for (const [seg, m] of Object.entries(res?.seatMapDetails || {})) bySeg[seg] = (m.rows || []).flatMap(r => r.cells || []).filter(c => c.cellCategory === 'Seat' && c.cellDetails?.cellCode && c.cellDetails?.cellID).map(c => c.cellDetails);
  for (const [pax, p] of Object.entries(res?.passengersDetails || {})) {
    if (p.passengerTypeCode === 'INF') continue;
    for (const [seg, seats] of Object.entries(bySeg)) {
      const allowedMap = p.passengersSeatMapAvailability?.[seg] || res.passengersSeatMapAvailability?.[pax]?.[seg];
      const allowed = allowedMap ? new Set(Object.values(allowedMap).flat()) : null;
      const c = seats.filter(d => (!allowed || allowed.has(d.cellCode)) && isAvail(d.seatPriceDetailsByPassenger?.[pax]?.paxCellAvailability || d.cellAvailability)).sort((a, b) => (a.cellAvailability === 'AvailableFree' ? 0 : 1) - (b.cellAvailability === 'AvailableFree' ? 0 : 1))[0];
      if (!c) continue;
      (sel[pax] ||= { setSegmentsSeats: {} }).setSegmentsSeats[seg] = { cellCode: c.cellCode, cellId: c.cellID };
      picked.push({ pax, seg, cellCode: c.cellCode, availability: c.cellAvailability });
    }
  }
  return picked.length ? { sel, picked } : null;
}
function chooseAncillaries(res, cats = ['Baggage', 'Meal']) { // from rx/life.mjs
  const sel = {}; const picked = [];
  for (const [pax, p] of Object.entries(res?.passengersAncillariesAvailabilty || {})) {
    if (p.passengerTypeCode === 'INF') continue;
    for (const cat of cats) {
      let done = false;
      for (const [avail, details, setKey] of [[p.segmentAncillariesAvailability, res.segmentsAncillariesDetails, 'setSegmentsAncillaries'], [p.journeyAncillariesAvailability, res.journeysAncillariesDetails, 'setJourneysAncillaries']]) {
        if (done) break;
        for (const [k, codes] of Object.entries(avail || {})) {
          const d = (details?.[k] || []).find(x => (codes || []).includes(x.code) && x.ancillaryCategory === cat && (x.availableCount == null || x.availableCount > 0));
          if (!d) continue;
          const tgt = ((sel[pax] ||= {})[setKey] ||= {}); (tgt[k] ||= []).push({ additionalServiceCategory: d.ancillaryCategory, ancillaryCode: d.code, quantity: '1' });
          picked.push({ pax, category: cat, serviceCode: d.serviceCode || d.code.split('#')[0], price: `${d.price?.amount ?? '?'} ${d.price?.currency ?? ''}` }); done = true; break;
        }
      }
    }
  }
  return picked.length ? { sel, picked } : null;
}
const reshopC = (bk, crit, pax, extra) => L.reshop({ ...L.idOf(bk), searchCriteria: crit, passengers: L.paxArray(pax || bk.pax), ...extra });
const one = (date) => [{ origin: O, destination: D, date }];
async function voidBooking(ev, bk, inChain = false) {
  const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided');
  let v = null;
  if (open.length) v = await L.voidTickets({ ...L.idOf(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
  const r2 = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(x => x.ticketStatus !== 'Voided');
  bk.voided = !open.length ? /cancel/i.test(r.res?.bookingStatus || JSON.stringify(r.res)) : (v?.status === 200 && left.length === 0);
  if (inChain) { ev.save(r, 'Retrieve_BeforeVoid'); if (v) ev.save(v, 'Void'); ev.save(r2, 'Retrieve_AfterVoid'); }
  else fs.writeFileSync(path.join(ev.dir, `Cleanup_Void_${bk.pnr}_req_res.json`), JSON.stringify({ note: 'Cleanup, not part of the bug chain', retrieveBefore: L.mask(r), void: L.mask(v), retrieveAfter: L.mask(r2) }, null, 2));
  ev.note(`cleanup ${bk.pnr}: Void ${v ? v.status : 'n/a'} cid ${v?.correlationId ?? '-'}; tickets after: ${tk(r2.res) || 'none'}; ${bk.voided ? 'VOIDED' : 'STILL ACTIVE'}${v && v.status >= 400 ? ' ' + errOf(v) : ''}`);
  L.saveState(st); return { v, r2 };
}
const hasRaw = (r) => { const b = r?.res || {}; return ['OriginalSupplierRequest', 'OriginalSupplierResponse', 'originalSupplierRequest', 'originalSupplierResponse'].some(k => b[k] != null && b[k] !== ''); };
const B = (why) => ['BLOCKED', why];

const C = {
  async 1(ev) { // Exchange must complete
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const rs = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop'); if (rs.status !== 200 || !rs.res?.offers?.length) return B(`Reshop ${t(rs)}, ${rs.res?.offers?.length ?? 0} offers`);
    const rp = ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }), 'Reprice'); if (rp.status !== 200) return B(`Reprice ${t(rp)}`);
    const ex = ev.save(await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }), 'Exchange');
    if (ex.res?.bookingToken) { bk.bookingToken = ex.res.bookingToken; L.saveState(st); }
    let after = '';
    if (ex.status === 200) { const r2 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange'); after = `; tickets before ${tk(bk.retrieve0)} → after ${tk(r2.res)}; segments after ${Object.values(r2.res?.flightSegments || {}).map(s => s.departureDateTime).join(',')}`; }
    return [ex.status === 200 ? 'PASS' : 'FAIL', `Exchange ${t(ex)} (cid ${ex.correlationId}), ${Math.round((Date.parse(ex.at) - Date.parse(rp.at) - rp.ms) / 1000)} s after the Reprice response${after}`];
  },
  async 2(ev) { // 4xx bodies must not carry raw supplier payloads
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const calls = [ev.save(await reshopC(bk, [{ origin: 'ZZZ', destination: D, date: L.dplus(37) }]), 'Reshop_UnknownOrigin_ZZZ'),
      ev.save(await reshopC(bk, one(L.dplus(355))), 'Reshop_Date_D+355'),
      ev.save(await reshopC(bk, [{ origin: O, destination: 'CDG', date: L.dplus(37) }]), 'Reshop_UnservedRoute_CAI-CDG')];
    const rs = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop_Valid');
    if (rs.status === 200) calls.push(ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: 'INVALID-OFFER-ID' }), 'Reprice_InvalidOfferId'));
    const errs = calls.filter(r => r.status >= 400), raw = errs.filter(hasRaw), sup = errs.filter(r => r.status === 409);
    const sec = errs.filter(r => /SecurityHeader|AgencyID|apiKey|secretKey/i.test(JSON.stringify(r.res)));
    ev.note(errs.map(r => `${r.correlationId}: HTTP ${r.status}${hasRaw(r) ? ' [OriginalSupplier* present]' : ''}`).join('; '));
    if (!errs.length) return ['INCONCLUSIVE', 'no 4xx response was produced'];
    return [raw.length || sec.length ? 'FAIL' : sup.length ? 'PASS' : 'INCONCLUSIVE', `${errs.length} error responses (${sup.length} supplier 409), ${raw.length} with OriginalSupplierRequest/Response, ${sec.length} with security-header data. ` + calls.map(r => `${t(r).slice(0, 120)}`).join(' ; ')];
  },
  async 3(ev) { // passenger mix must match the booking
    const { bk, blocked } = await book(ev, { pax: { ADT: 2, INF: 1 } }); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const v = [['Reshop_Only2ADT', { ADT: 2 }], ['Reshop_InfantAsChild', { ADT: 2, CHD: 1 }], ['Reshop_3ADT', { ADT: 3 }]].map(x => x);
    const res = []; for (const [lbl, pax] of v) res.push([lbl, ev.save(await reshopC(bk, one(L.dplus(37)), pax), lbl)]);
    const ctl = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop_Control_2ADT1INF');
    const ok = res.every(([, r]) => r.status >= 400 && r.status < 500);
    return [ok ? 'PASS' : 'FAIL', res.map(([l, r]) => `${l}: ${t(r).slice(0, 140)}${r.status === 200 ? ` (${r.res?.offers?.length ?? 0} offers)` : ''}`).join('; ') + `; control: ${t(ctl)} (${ctl.res?.offers?.length ?? 0} offers)`];
  },
  async 4(ev) { // fare-family data on Reshop offers
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const rs = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop'); const offers = rs.res?.offers || [];
    if (rs.status !== 200 || !offers.length) return B(`Reshop ${t(rs)}`);
    const pcs = rs.res.priceClasses || {}, bgs = rs.res.baggageDetails || {};
    const refs = offers.flatMap(o => (o.passengerFareBreakdown || []).flatMap(p => (p.segmentDetails || []).map(s => ({ pc: s.priceClassRefId, bg: s.baggageDetailsRefId }))));
    const pcOk = refs.filter(r => r.pc && pcs[r.pc]).length, bgOk = refs.filter(r => r.bg && bgs[r.bg]).length;
    ev.note(`price classes: ${Object.values(pcs).map(p => p.priceClassName).join(', ') || 'none'}`);
    return [pcOk === refs.length && bgOk === refs.length && refs.length ? 'PASS' : 'FAIL', `${offers.length} offers, priceClasses ${Object.keys(pcs).length}, baggageDetails ${Object.keys(bgs).length}; segment refs resolving: priceClass ${pcOk}/${refs.length}, baggage ${bgOk}/${refs.length}`];
  },
  async 5(ev) { // priceDetails = new fare; baseDifference/taxDifference vs original
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    const p0 = bk.retrieve0?.selectedOffer?.priceDetails; const ob = L.amt(p0?.totalBaseAmount), ot = L.amt(p0?.totalTaxAmount);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const rs = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop'); const offers = rs.res?.offers || [];
    if (rs.status !== 200 || !offers.length) return B(`Reshop ${t(rs)}`);
    const bad = [];
    for (const o of offers) { const pd = o.priceDetails || {}, mp = o.modifyPrice || {}; const nb = L.amt(pd.totalBaseAmount), ntx = L.amt(pd.totalTaxAmount);
      if (L.eq2(nb, L.amt(mp.penalty)) && L.amt(mp.penalty) > 0) bad.push('priceDetails base = penalty');
      else if (L.eq2(L.amt(pd.totalAmount), L.amt(mp.totalPayable)) && L.amt(mp.penalty) > 0) bad.push('priceDetails total = totalPayable');
      if (!L.eq2(L.amt(mp.baseDifference), Math.max(0, nb - ob))) bad.push('baseDifference != max(0, new base - original base)');
      if (!L.eq2(L.amt(mp.taxDifference), Math.max(0, ntx - ot))) bad.push(`taxDifference ${L.amt(mp.taxDifference)} != max(0, new tax ${ntx} - original tax ${ot})`); }
    const o0 = offers[0];
    ev.note(`original booking: base ${ob}, tax ${ot}, total ${L.amt(p0?.totalAmount)}`);
    ev.note(`offer0 ${itin(rs.res, o0)} ${L.rbdOf(o0)}: priceDetails ${JSON.stringify(o0.priceDetails && { base: L.amt(o0.priceDetails.totalBaseAmount), tax: L.amt(o0.priceDetails.totalTaxAmount), total: L.amt(o0.priceDetails.totalAmount) })}; modifyPrice ${JSON.stringify(o0.modifyPrice && Object.fromEntries(Object.entries(o0.modifyPrice).filter(([, v]) => v && typeof v === 'object' && 'amount' in v).map(([k, v]) => [k, v.amount])))}`);
    const sr = ev.save(await L.search({ searchCriteria: one(L.dplus(37)), passengers: L.paxArray(bk.pax), applyUpselling: false, isDebug: false }), 'Search_SameDay_Reference');
    const want = segsOf(rs.res, o0).map(s => s.marketingFlightNumber).join('+');
    const ref = (sr.res?.offers || []).find(o => segsOf(sr.res, o).map(s => s.marketingFlightNumber).join('+') === want && L.rbdOf(o) === L.rbdOf(o0));
    ev.note(`Search reference for the same flight/RBD: ${ref ? `base ${L.amt(ref.priceDetails?.totalBaseAmount)}, tax ${L.amt(ref.priceDetails?.totalTaxAmount)}, total ${L.amt(ref.priceDetails?.totalAmount)}` : 'not found'}`);
    const rp = ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: o0.offerId }), 'Reprice');
    ev.note(`Reprice modifyPrice: ${JSON.stringify(rp.res?.selectedOffer?.modifyPrice ?? rp.res?.modifyPrice).slice(0, 500)}`);
    const kinds = [...new Set(bad)];
    return [bad.length ? 'FAIL' : 'PASS', `${offers.length} offers, ${bad.length} defects (${kinds.join('; ') || 'none'}). Original base ${ob}/tax ${ot}; offer0 priceDetails base ${L.amt(o0.priceDetails?.totalBaseAmount)}/tax ${L.amt(o0.priceDetails?.totalTaxAmount)}/total ${L.amt(o0.priceDetails?.totalAmount)}; modifyPrice baseDifference ${L.amt(o0.modifyPrice?.baseDifference)}, taxDifference ${L.amt(o0.modifyPrice?.taxDifference)}, penalty ${L.amt(o0.modifyPrice?.penalty)}, totalPayable ${L.amt(o0.modifyPrice?.totalPayable)}${ref ? `; Search fare same flight/RBD ${L.amt(ref.priceDetails?.totalAmount)}` : ''}`];
  },
  async 6(ev) { // other credentialsSelectors must not see the EGY booking
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    const rs = []; for (const sel of ['UAE', 'KSA', 'USA']) rs.push([sel, ev.save(await L.call('POST', 'api/v2/Reissue/Eligibility', { supplier: L.SUPPLIER, credentialsSelector: sel, ...L.idOf(bk) }), `Eligibility_Selector_${sel}`)]);
    const ctl = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility_Control_EGY');
    const ok = rs.every(([, r]) => r.status >= 400);
    return [ok ? 'PASS' : 'FAIL', rs.map(([s, r]) => `${s}: ${t(r).slice(0, 120)}${r.status === 200 ? ' ' + JSON.stringify(r.res) : ''}`).join('; ') + `; control EGY ${t(ctl)} ${ctl.status === 200 ? JSON.stringify(ctl.res) : ''}`];
  },
  async 7(ev) { // Book with seat; Book with baggage/meal
    const a = await book(ev, { seat: true, label: 'Seat_' });
    const b = await book(ev, { anc: true, label: 'Ancillary_' });
    const res = [['seat', a], ['baggage/meal', b]].map(([k, x]) => `${k}: ${x.bk ? `Book 200 PNR ${x.bk.pnr} (cid ${x.bookCall.correlationId})` : x.blocked}`);
    const fail = [a, b].filter(x => x.bookCall && x.bookCall.status >= 400), blk = [a, b].filter(x => !x.bk && !x.bookCall);
    return [fail.length ? 'FAIL' : blk.length === 2 ? 'BLOCKED' : blk.length ? 'PASS (partial)' : 'PASS', res.join('; ')];
  },
  async 8(ev) { // penalty per passenger type
    const { bk, blocked } = await book(ev, { pax: { ADT: 2, CHD: 1, INF: 1 } }); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const rs = ev.save(await reshopC(bk, one(L.dplus(37))), 'Reshop'); const o = rs.res?.offers?.[0]; if (!o) return B(`Reshop ${t(rs)}`);
    const pfb = o.modifyPrice?.passengerFareBreakdown || o.passengerFareBreakdown || [];
    const lines = pfb.map(p => `${p.passengerTypeCode} x${p.passengerQuantity}: penalty ${L.amt(p.penalty)}, total ${L.amt(p.paxTotalAmount)}`);
    const types = pfb.map(p => p.passengerTypeCode), dup = types.length !== new Set(types).size;
    const pen = (c) => pfb.filter(p => p.passengerTypeCode === c).map(p => L.amt(p.penalty) / (p.passengerQuantity || 1));
    const adt = pen('ADT')[0], inf = pen('INF')[0];
    const infSame = inf != null && adt != null && L.eq2(inf, adt) && adt > 0;
    ev.note(`modifyPrice passengerFareBreakdown: ${lines.join('; ')}; total penalty ${L.amt(o.modifyPrice?.penalty)}`);
    return [dup || infSame ? 'FAIL' : 'PASS', `2 ADT + 1 CHD + 1 INF: ${lines.join('; ')} (one line per type: ${!dup}; infant penalty equal to adult: ${infSame})`];
  },
  async 9(ev) { // Reprice with responseId of A and offerId of B
    const a = await book(ev, { label: 'A_' }); if (!a.bk) return B('booking A: ' + a.blocked);
    const b = await book(ev, { label: 'B_', journeys: [[O, D, L.dplus(31)]] }); if (!b.bk) return B('booking B: ' + b.blocked);
    ev.save(await L.eligibility(L.idOf(a.bk)), 'A_Eligibility'); const ra = ev.save(await reshopC(a.bk, one(L.dplus(37))), 'A_Reshop');
    ev.save(await L.eligibility(L.idOf(b.bk)), 'B_Eligibility'); const rb = ev.save(await reshopC(b.bk, one(L.dplus(38))), 'B_Reshop');
    if (!ra.res?.offers?.length || !rb.res?.offers?.length) return B(`Reshop A ${t(ra)}, B ${t(rb)}`);
    const mix = ev.save(await L.reprice({ responseId: ra.res.responseId, selectedOfferId: rb.res.offers[0].offerId }), 'Reprice_ResponseIdA_OfferIdB');
    const ctl = ev.save(await L.reprice({ responseId: ra.res.responseId, selectedOfferId: ra.res.offers[0].offerId }), 'Reprice_Control_A_A');
    return [mix.status >= 400 && mix.status < 500 ? 'PASS' : 'FAIL', `Reprice responseId A + offerId B → ${t(mix)}; control A/A → ${t(ctl)}`];
  },
  async 10(ev) { // round trip out-of-order and both-leg reshop
    const { bk, blocked } = await book(ev, { journeys: [[O, D, L.dplus(30)], [D, O, L.dplus(37)]] }); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const ooo = ev.save(await reshopC(bk, [{ origin: O, destination: D, date: L.dplus(45) }, { origin: D, destination: O, date: L.dplus(37) }]), 'Reshop_OutboundAfterInbound');
    const oooOnly = ev.save(await reshopC(bk, [{ origin: O, destination: D, date: L.dplus(45) }]), 'Reshop_OnlyOutbound_D+45');
    let rpTxt = '';
    if (oooOnly.status === 200 && oooOnly.res?.offers?.length) { const rp = ev.save(await L.reprice({ responseId: oooOnly.res.responseId, selectedOfferId: oooOnly.res.offers[0].offerId }), 'Reprice_OnlyOutbound'); rpTxt = `, Reprice ${t(rp)}`; }
    const ctlIn = ev.save(await reshopC(bk, [{ origin: O, destination: D, date: L.dplus(33) }]), 'Reshop_Control_OutboundOnly_D+33_InOrder');
    ev.note(`control (outbound only to D+33, still before the inbound D+37): ${t(ctlIn).slice(0, 160)}, ${ctlIn.res?.offers?.length ?? 0} offers`);
    const both = ev.save(await reshopC(bk, [{ origin: O, destination: D, date: L.dplus(34) }, { origin: D, destination: O, date: L.dplus(41) }]), 'Reshop_BothLegs');
    const n = (r) => r.res?.offers?.length ?? 0;
    const okOoo = (ooo.status >= 400 || n(ooo) === 0) && (oooOnly.status >= 400 || n(oooOnly) === 0);
    const okBoth = (both.status === 200 && n(both) > 0) || both.status === 409;
    return [okOoo && okBoth ? 'PASS' : 'FAIL', `out-of-order (both legs, outbound D+45 after inbound D+37): ${t(ooo).slice(0, 160)}, ${n(ooo)} offers; outbound only D+45: ${t(oooOnly).slice(0, 160)}, ${n(oooOnly)} offers${rpTxt}; both legs D+34/D+41: ${t(both).slice(0, 160)}, ${n(both)} offers`];
  },
  async 11(ev) { // unknown airport → 400
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const z = ev.save(await reshopC(bk, [{ origin: 'ZZZ', destination: D, date: L.dplus(37) }]), 'Reshop_Origin_ZZZ');
    const x = ev.save(await reshopC(bk, [{ origin: 'XXX', destination: D, date: L.dplus(37) }]), 'Reshop_Origin_XXX');
    return [z.status === 400 && x.status === 400 ? 'PASS' : 'FAIL', `ZZZ → ${t(z)}; XXX → ${t(x)}`];
  },
  async 12(ev) { // gdsPNR required
    const { bk, blocked } = await book(ev); if (!bk) return B(blocked);
    const e = ev.save(await L.eligibility({ pnr: bk.pnr, bookingToken: bk.bookingToken }), 'Eligibility_NoGdsPNR');
    const r = ev.save(await L.reshop({ pnr: bk.pnr, bookingToken: bk.bookingToken, searchCriteria: one(L.dplus(37)), passengers: L.paxArray(bk.pax) }), 'Reshop_NoGdsPNR');
    const ctl = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility_Control_WithGdsPNR');
    return [e.status === 400 && r.status === 400 ? 'PASS' : 'FAIL', `booking gdsPNR "${bk.gdsPNR}"; Eligibility without gdsPNR → ${t(e)}; Reshop without gdsPNR → ${t(r)}${r.status === 200 ? ` (${r.res?.offers?.length ?? 0} offers)` : ''}; control ${t(ctl)}`];
  },
};

async function run(n) {
  const ev = new Ev(n); console.log(`\n=== ${ev.id}: ${T[n]}`);
  let verdict = 'ERROR', summary = '';
  try { [verdict, summary] = await C[n](ev); }
  catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e)); summary = String(e.message || e); }
  for (const bk of ev.pnrs) if (!bk.voided) { try { await voidBooking(ev, bk); } catch (e) { ev.note(`cleanup error ${bk.pnr}: ${e.message}`); } }
  ev.finish(verdict, summary);
}
if (WHICH === 'void') {
  for (const bk of Object.values(st.bookings)) { const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName }); console.log(bk.ado, bk.pnr, bk.voided ? 'voided' : 'ACTIVE', r.status, r.res?.bookingStatus, tk(r.res)); }
} else for (const id of WHICH.split(',')) await run(Number(id));
