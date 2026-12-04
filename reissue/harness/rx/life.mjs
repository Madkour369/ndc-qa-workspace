// TC-LIFE suite runner (supplier-agnostic): lifecycle, SeatMap and ancillary interactions with Reissue.
// Cases: reissue/TestCases/Integration/Lifecycle_Seat_Ancillary_Reissue.md. Configuration: NDC_BASE, NDC_SUPPLIER, NDC_SELECTOR,
// LIFE_ORIGIN, LIFE_DEST, LIFE_BOOK_DAYS, LIFE_RESHOP_DAYS, LIFE_CABIN, LIFE_FAMILY, LIFE_CARRIER (see the case file).
// Every PNR is voided / cancelled at the end of its own case and logged in the PNR log. Nothing is printed unmasked.
// Usage: node life.mjs [TC-LIFE-01 TC-LIFE-03 ...]   (no argument = all seven cases)
import { L, st, errOf, bodyText, sleep, note, save, crit } from './cfg.mjs';
const { runCase, PASS, FAIL, BLOCKED } = L;

const E = process.env;
const CFG = { o: E.LIFE_ORIGIN || 'RUH', d: E.LIFE_DEST || 'JED', bookDays: +(E.LIFE_BOOK_DAYS || 31), reshopDays: +(E.LIFE_RESHOP_DAYS || 38),
  cabin: E.LIFE_CABIN || 'Economy', fam: E.LIFE_FAMILY ?? 'Smart', carrier: E.LIFE_CARRIER || '' };
const ONLY = process.argv.slice(2);
const want = (id) => !ONLY.length || ONLY.includes(id);
const S = { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR };
const post = (route, body) => L.call('POST', route, { ...S, ...body });
const api = {
  getAncillary: (b) => post('api/v2/Ancillary/GetAncillary', b),
  seatMap: (b) => post('api/v2/SeatMap/Seat', b),
  seatAfterHold: (b) => post('api/v2/SeatMap/SeatAfterHold', b),
  fareCheck: (b) => post('api/v2/Ancillary/FareCheck', b),
};
const ord = (b) => ({ ...L.idOf(b), surName: b.surName });
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const cidOf = (r) => r?.correlationId || 'n/a';
const tks = (r) => Object.values(r?.res?.tickets || {});
const segList = (res) => Object.entries(res?.flightSegments || {}).map(([k, s]) => ({ k, txt: `${s.origin}-${s.destination} ${String(s.departureDateTime).slice(0, 16)}` }));
const segTxt = (res) => segList(res).map(s => s.txt).join(' | ');

// ---------- offer selection (generic: cabin, optional family, optional carrier) ----------
const cab = (o) => o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.cabinCode || '';
const fam = (res, o) => res?.priceClasses?.[o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName || '';
const carrierOk = (res, o) => !CFG.carrier || (o.offerJourneys || []).every(j => (res.journeys?.[j]?.segmentRefIds || []).every(s => res.flightSegments?.[s]?.marketingCarrierCode === CFG.carrier && res.flightSegments?.[s]?.operatingCarrierCode === CFG.carrier));
function chooseOffer(res, { hold = false, family = CFG.fam } = {}) {
  const all = (res?.offers || []).filter(o => new RegExp('^' + CFG.cabin, 'i').test(cab(o)) && carrierOk(res, o) && (!hold || o.canBeHeld !== false));
  return all.find(o => !family || fam(res, o) === family) || all[0] || null;
}

// ---------- extras selection ----------
const isAvail = (v) => typeof v === 'string' && v.startsWith('Available') && v !== 'AvailableAferReservation';
function chooseSeats(res) {
  const sel = {}; const picked = [];
  const bySeg = {};
  for (const [seg, m] of Object.entries(res?.seatMapDetails || {})) bySeg[seg] = (m.rows || []).flatMap(r => r.cells || []).filter(c => c.cellCategory === 'Seat' && c.cellDetails?.cellCode && c.cellDetails?.cellID).map(c => c.cellDetails);
  for (const [pax, p] of Object.entries(res?.passengersDetails || {})) {
    if (p.passengerTypeCode === 'INF') continue;
    for (const [seg, seats] of Object.entries(bySeg)) {
      const allowedMap = p.passengersSeatMapAvailability?.[seg] || res.passengersSeatMapAvailability?.[pax]?.[seg];
      const allowed = allowedMap ? new Set(Object.values(allowedMap).flat()) : null;
      const c = seats.filter(d => (!allowed || allowed.has(d.cellCode)) && isAvail(d.seatPriceDetailsByPassenger?.[pax]?.paxCellAvailability || d.cellAvailability))
        .sort((a, b) => (a.cellAvailability === 'AvailableFree' ? 0 : 1) - (b.cellAvailability === 'AvailableFree' ? 0 : 1))[0];
      if (!c) continue;
      (sel[pax] ||= { setSegmentsSeats: {} }).setSegmentsSeats[seg] = { cellCode: c.cellCode, cellId: c.cellID };
      picked.push({ pax, seg, cellCode: c.cellCode, cellId: c.cellID, availability: c.cellAvailability });
    }
  }
  return picked.length ? { sel, picked } : null;
}
function chooseAncillaries(res, cats = ['Baggage', 'Meal']) {
  const sel = {}; const picked = [];
  const item = (d) => ({ additionalServiceCategory: d.ancillaryCategory, ancillaryCode: d.code, quantity: '1' });
  const price = (d) => `${d.price?.amount ?? '?'} ${d.price?.currency ?? ''}`.trim();
  for (const [pax, p] of Object.entries(res?.passengersAncillariesAvailabilty || {})) {
    if (p.passengerTypeCode === 'INF') continue;
    for (const cat of cats) {
      let done = false;
      for (const [lvl, avail, details, setKey] of [['segment', p.segmentAncillariesAvailability, res.segmentsAncillariesDetails, 'setSegmentsAncillaries'], ['journey', p.journeyAncillariesAvailability, res.journeysAncillariesDetails, 'setJourneysAncillaries']]) {
        if (done) break;
        for (const [k, codes] of Object.entries(avail || {})) {
          const d = (details?.[k] || []).find(x => (codes || []).includes(x.code) && x.ancillaryCategory === cat && (x.availableCount == null || x.availableCount > 0));
          if (!d) continue;
          const tgt = ((sel[pax] ||= {})[setKey] ||= {}); (tgt[k] ||= []).push(item(d));
          picked.push({ pax, level: lvl, key: k, category: cat, serviceCode: d.serviceCode || d.code.split('#')[0], price: price(d) }); done = true; break;
        }
      }
    }
  }
  return picked.length ? { sel, picked } : null;
}

// ---------- order extras summary (from Retrieve / Exchange responses; no ticket numbers) ----------
function extras(res) {
  const segs = new Set(Object.keys(res?.flightSegments || {})); const jnys = new Set(Object.keys(res?.journeys || {}));
  const sname = (k) => { const s = res?.flightSegments?.[k]; return s ? `${s.origin}-${s.destination} ${String(s.departureDateTime).slice(0, 10)}` : `unknown segment ${String(k).slice(0, 8)}`; };
  const seats = []; const anc = []; const orphans = [];
  for (const [, bySeg] of Object.entries(res?.passengersSelectedSeats || {})) for (const [seg, d] of Object.entries(bySeg || {})) { seats.push(`${d.cellCode} on ${sname(seg)}${d.price ? ` (${d.price.amount} ${d.price.currency})` : ''}`); if (!segs.has(seg)) orphans.push(`seat ${d.cellCode} on a segment not in the order`); }
  for (const [, a] of Object.entries(res?.passengersSelectedAncillaries || {})) {
    for (const [seg, list] of Object.entries(a?.segmentsSelectedAncillaries || {})) for (const d of list || []) { anc.push(`${d.additionalServiceCategory}:${d.serviceCode || String(d.ancillaryCode).split('#')[0]} on ${sname(seg)}${d.price ? ` (${d.price.amount} ${d.price.currency})` : ''}`); if (!segs.has(seg)) orphans.push(`${d.additionalServiceCategory} ${d.serviceCode || ''} on a segment not in the order`); }
    for (const [j, list] of Object.entries(a?.journyesSelectedAncillaries || a?.journeysSelectedAncillaries || {})) for (const d of list || []) { anc.push(`${d.additionalServiceCategory}:${d.serviceCode || String(d.ancillaryCode).split('#')[0]} on journey${d.price ? ` (${d.price.amount} ${d.price.currency})` : ''}`); if (jnys.size && !jnys.has(j)) orphans.push(`${d.additionalServiceCategory} ${d.serviceCode || ''} on a journey not in the order`); }
  }
  const emd = Object.values(res?.emdTickets || {}).flat().map(e => ({ status: e.ticketStatus, service: e.serviceCode || String(e.ancillaryCode || '').split('#')[0], onOrder: (e.segmentRefIds || []).every(s => segs.has(s)) }));
  const tickets = Object.values(res?.tickets || {}).map(x => x.ticketStatus);
  return { seats, anc, emd, tickets, orphans, txt: `seats [${seats.join('; ') || 'none'}]; ancillaries [${anc.join('; ') || 'none'}]; EMDs [${emd.map(e => `${e.service}:${e.status}${e.onOrder ? '' : ' (segment not in order)'}`).join(', ') || 'none'}]; tickets [${tickets.join(', ') || 'none'}]` };
}
const money = (o) => { const m = o?.modifyPrice; if (!m) return 'no modifyPrice'; const a = (x) => x?.amount; return `base ${a(m.baseDifference)}, tax ${a(m.taxDifference)}, penalty ${a(m.penalty)}, totalPayable ${a(m.totalPayable)} ${m.totalPayable?.currency ?? ''}`; };

// ---------- booking ----------
async function retr(b) { let r; for (let i = 0; i < 3; i++) { r = await L.retrieve(ord(b)); if (r.status === 200 || (r.status === 409 && /cancel/i.test(bodyText(r)))) return r; await sleep(4000); } return r; }
/** Search -> FareConfirm -> AddPassengerDetails -> [GetAncillary] -> [SeatMap] -> [FareCheck] -> Book|Hold. */
async function arrange(key, id, { mode = 'Book', seat = false, anc = false, purpose }) {
  key += E.LIFE_KEY_SUFFIX || ''; // e.g. LIFE05-R17: one fresh PNR per retested bug, each kept as its own row in the PNR log
  if (st.bookings[key]) throw new Error(`${key} already used by PNR ${st.bookings[key].pnr}; every case books a fresh PNR (set a new LIFE_KEY_SUFFIX)`);
  L.setCase(id);
  const ev = {}; const out = { key, ev };
  const blocked = (step, r, why) => Object.assign(out, { blocked: `${step}: ${why || t(r)} (Correlation ID ${cidOf(r)})`, blockedCall: r });
  const s = ev.search = await L.search({ searchCriteria: [crit(CFG.o, CFG.d, CFG.bookDays)], passengers: L.paxArray({ ADT: 1 }), applyUpselling: false, isDebug: false });
  const offer = s.status === 200 ? chooseOffer(s.res, { hold: mode === 'Hold' }) : null;
  if (!offer) return blocked('Search', s, `no ${CFG.cabin}${mode === 'Hold' ? ' holdable' : ''} offer (${t(s)})`);
  const fc = ev.fareConfirm = await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId });
  if (fc.status !== 200) return blocked('FareConfirm', fc);
  const pp = L.buildPax({ ADT: 1 });
  const ap = ev.addPax = await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList });
  if (ap.status !== 200) return blocked('AddPassengerDetails', ap);
  let ids = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId }; let fcRequired = false;
  if (anc) {
    const ga = ev.getAncillary = await api.getAncillary({ ...ids, selectedBundles: null });
    if (ga.status !== 200) return blocked('GetAncillary', ga);
    const ch = chooseAncillaries(ga.res); if (!ch) return blocked('GetAncillary', ga, 'HTTP 200 but no Baggage or Meal ancillary is offered');
    out.anc = ch; ids = { responseId: ga.res.responseId || ids.responseId, selectedOfferId: ga.res.offerId || ids.selectedOfferId }; fcRequired ||= !!ga.res.isFareCheckRequired;
  }
  if (seat) {
    const sm = ev.seatMap = await api.seatMap({ ...ids, selectedBundles: null }); // ids not taken from SeatMap (collection rule)
    if (sm.status !== 200) return blocked('SeatMap/Seat', sm);
    const ch = chooseSeats(sm.res); if (!ch) return blocked('SeatMap/Seat', sm, 'HTTP 200 but no available seat');
    out.seat = ch; fcRequired ||= !!sm.res.isFareCheckRequired;
  }
  const selections = { passengersSelectedAncillaries: out.anc?.sel ?? null, passengersSelectedSeats: out.seat?.sel ?? null };
  if ((anc || seat) && fcRequired) {
    const fk = ev.fareCheck = await api.fareCheck({ ...ids, ...selections });
    if (fk.status !== 200) return blocked('FareCheck', fk);
    ids = { responseId: fk.res.responseId || ids.responseId, selectedOfferId: fk.res.selectedOffer?.offerId || fk.res.offerId || ids.selectedOfferId };
    out.fareCheckTotal = fk.res.selectedOffer?.totalPrice ?? fk.res.selectedOffer?.price ?? null;
  }
  const body = { ...ids, selectedBundles: null, ...(anc || seat ? selections : {}) };
  const b = ev.book = mode === 'Hold' ? await L.hold(body) : await L.book(body);
  if (b.status !== 200 || !b.res?.pnr) return blocked(mode + (anc || seat ? ' with the selected extras' : ''), b);
  const rec = { key, pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax: { ADT: 1 }, mode, routeType: 'one-way direct', purpose,
    itinerary: `${CFG.o}-${CFG.d} ${crit(CFG.o, CFG.d, CFG.bookDays).date.slice(0, 10)}`, cabin: `${cab(offer)}/${fam(s.res, offer)}${seat ? ' + seat' : ''}${anc ? ' + baggage/meal' : ''}`,
    orderId: b.res.orderId ?? null, createdAt: new Date().toISOString(), bookCid: b.correlationId, status: mode === 'Hold' ? 'Held' : 'Ticketed', voided: false, keep: false, history: [] };
  st.bookings[key] = rec; save();
  const r = ev.retrieveBook = await retr(rec);
  rec.tickets = tks(r).map(x => ({ n: x.ticketNumber, s: x.ticketStatus, c: x.carrierCode })); rec.bookingStatus = r.res?.bookingStatus; save();
  note(key, `${mode} ${b.status} (${b.correlationId})${seat ? `; seat ${out.seat.picked.map(p => p.cellCode).join(',')}` : ''}${anc ? `; ancillaries ${out.anc.picked.map(p => p.category + ':' + p.serviceCode).join(',')}` : ''}`);
  console.log(`  ${key} ${rec.pnr} ${mode} ${rec.cabin} tickets ${rec.tickets.length} status ${rec.bookingStatus}`);
  return Object.assign(out, { rec });
}
function setToken(b, r) { if (r?.status === 200 && r.res?.bookingToken && r.res.bookingToken !== b.bookingToken) { b.bookingToken = r.res.bookingToken; b.history.push('bookingToken changed'); save(); } }
/** Eligibility -> Reshop -> Reprice -> Exchange -> Retrieve on the booking; stops at the first non-200. */
async function chain(b) {
  const c = {};
  c.el = await L.eligibility(L.idOf(b));
  c.rs = await L.reshopFor(b, [crit(CFG.o, CFG.d, CFG.reshopDays)], L.paxArray(b.pax));
  if (c.rs.status !== 200) return { ...c, stop: 'Reshop', stopCall: c.rs };
  c.offer = chooseOffer(c.rs.res);
  if (!c.offer) return { ...c, stop: 'Reshop', stopCall: c.rs, noOffer: true };
  c.rp = await L.reprice({ responseId: c.rs.res.responseId, selectedOfferId: c.offer.offerId });
  if (c.rp.status !== 200) return { ...c, stop: 'Reprice', stopCall: c.rp };
  c.ex = await L.exchange({ responseId: c.rp.res.responseId, selectedOfferId: c.rp.res.selectedOffer.offerId });
  if (c.ex.status !== 200) return { ...c, stop: 'Exchange', stopCall: c.ex };
  setToken(b, c.ex); note(b.key, `reissue ${CFG.bookDays} -> D+${CFG.reshopDays} (Exchange ${c.ex.correlationId})`);
  c.after = await retr(b);
  return c;
}
const chainTxt = (c) => `Eligibility ${t(c.el)}${c.el?.status === 200 ? ' isChangeable=' + c.el.res?.isChangeable : ''}; Reshop ${t(c.rs)}${c.rs?.status === 200 ? ` (${c.rs.res?.offers?.length ?? 0} offers)` : ''}; Reprice ${t(c.rp)}; Exchange ${t(c.ex)}`;
const evOf = (...xs) => xs.flat().filter(r => r && r.correlationId);

// ---------- cleanup ----------
async function cleanup(b) {
  if (!b || b.voided) return;
  L.setCase('CLEANUP-' + b.key);
  const r = await retr(b);
  const live = tks(r).filter(x => x.ticketStatus !== 'Voided' && x.ticketStatus !== 'Refunded');
  if (r.status === 200 && !live.length && b.mode === 'Hold') {
    const c = await L.cancelAfterHold(ord(b)); const ra = await retr(b);
    b.voided = c.status === 200; b.voidCid = c.correlationId; b.voidNote = `(CancelAfterHold ${c.status}; Retrieve after ${ra.status})`;
    b.bookingStatus = ra.status === 200 ? ra.res.bookingStatus : `Retrieve ${ra.status} ${errOf(ra).slice(0, 50)}`;
    note(b.key, `cleanup CancelAfterHold ${c.status} (${c.correlationId})`);
  } else if (r.status === 200 && live.length) {
    const v = await L.voidTickets({ ...ord(b), voidTickets: live.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
    const ra = await retr(b); const vs = [...new Set((v.res?.voidedTickets || []).map(x => x.ticketStatus))].join('/');
    const emdV = Object.values(v.res?.emdTickets || {}).flat().map(e => e.ticketStatus);
    b.voided = v.status === 200 && v.res?.voided === true; b.voidCid = v.correlationId;
    b.voidNote = `(Void ${v.status}, ${live.length} tickets; Void reports ${vs || 'n/a'}${emdV.length ? `; EMDs ${[...new Set(emdV)].join('/')}` : ''}; Retrieve after ${ra.status})`;
    b.bookingStatus = ra.status === 200 ? ra.res.bookingStatus : `Retrieve ${ra.status} ${errOf(ra).slice(0, 50)}`;
    b.tickets = (b.tickets || []).map(x => ({ ...x, s: b.voided ? 'Voided (Void 200)' : x.s }));
    note(b.key, `cleanup void ${v.status} (${v.correlationId})`);
  } else if (!(r.status === 200 || (r.status === 409 && /cancel/i.test(bodyText(r))))) {
    b.voided = false; b.voidNote = `(cleanup could not read the order: Retrieve ${t(r)}; retry cleanup)`; note(b.key, `cleanup Retrieve failed ${r.status} (${r.correlationId})`);
  } else {
    // Nothing active: already cancelled/voided (Retrieve 409 "cancelled" or no live ticket).
    b.voided = true; b.voidNote = `(nothing active at cleanup: Retrieve ${r.status} ${r.status === 200 ? r.res?.bookingStatus : errOf(r).slice(0, 60)})`;
    b.bookingStatus = r.status === 200 ? r.res?.bookingStatus : `Retrieve ${r.status} ${errOf(r).slice(0, 50)}`;
    note(b.key, `cleanup: nothing active (${r.correlationId})`);
  }
  save(); console.log(`  cleanup ${b.key} ${b.pnr}: ${b.voided ? 'OK' : 'NOT VOIDED'} ${b.voidNote}`);
}
const rejected = (r) => r && r.status >= 400 && r.status < 500 && !/"offers"\s*:\s*\[\s*\{/.test(bodyText(r));

// =====================================================================================================
const results = {};
// ---------- TC-LIFE-01: held, unissued PNR ----------
if (want('TC-LIFE-01')) {
  const id = 'TC-LIFE-01'; const a = await arrange('LIFE01', id, { mode: 'Hold', purpose: 'TC-LIFE-01 held (never ticketed) -> reissue attempts, then CancelAfterHold' });
  if (a.blocked) await runCase(st, id, async () => BLOCKED(`arrange stopped at ${a.blocked}`));
  else {
    const b = a.rec; L.setCase(id);
    const el = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, [crit(CFG.o, CFG.d, CFG.reshopDays)], L.paxArray(b.pax));
    let rp, ex; const off = rs.status === 200 ? chooseOffer(rs.res) : null;
    if (off) { rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: off.offerId }); if (rp.status === 200) ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); }
    const after = await retr(b); const issued = tks(after).length > 0;
    const txt = `held PNR (Retrieve before: ${a.ev.retrieveBook.res?.bookingStatus}, ${tks(a.ev.retrieveBook).length} tickets). Eligibility ${t(el)}${el.status === 200 ? ' isChangeable=' + el.res?.isChangeable : ''}; Reshop ${t(rs)}${rs.status === 200 ? ` (${rs.res?.offers?.length ?? 0} offers)` : ''}; Reprice ${rp ? t(rp) : 'not reachable (no Reshop ids)'}; Exchange ${ex ? t(ex) : 'not reachable'}; Retrieve after: ${after.status === 200 ? after.res?.bookingStatus + ', ' + tks(after).length + ' tickets' : t(after)}`;
    await runCase(st, id, async () => {
      if ([el, rs, rp, ex].some(r => r && r.status >= 500)) return FAIL(`server error. ${txt}`, { ev: evOf(a.ev.retrieveBook, el, rs, rp, ex, after) });
      if (rejected(rs) && !issued) return PASS(txt, el.status === 200 && el.res?.isChangeable === true ? 'Eligibility says isChangeable=true for an unticketed hold (recorded, see TC-ELIG-NEG-01)' : undefined);
      if (ex?.status === 200 || issued) return FAIL(`held PNR was reissued/ticketed through Exchange. ${txt}`, { ev: evOf(a.ev.retrieveBook, el, rs, rp, ex, after) });
      return FAIL(`Reshop on a held, unticketed PNR was not rejected. ${txt}`, { ev: evOf(a.ev.retrieveBook, el, rs, rp, ex, after) });
    });
    await cleanup(b);
  }
}

// ---------- TC-LIFE-02: cancelled hold (a) + voided ticketed PNR (b) ----------
if (want('TC-LIFE-02')) {
  const id = 'TC-LIFE-02'; const parts = []; const ev = []; let fail = false, server = false, block = '';
  const a = await arrange('LIFE02A', id, { mode: 'Hold', purpose: 'TC-LIFE-02 (a) cancelled hold -> reissue attempts' });
  if (a.blocked) block = `(a) arrange stopped at ${a.blocked}`;
  else {
    const b = a.rec; L.setCase(id);
    const c = await L.cancelAfterHold(ord(b)); b.voided = c.status === 200; b.voidCid = c.correlationId; b.voidNote = `(CancelAfterHold ${c.status} before the reissue attempts)`; note(b.key, `CancelAfterHold ${c.status} (${c.correlationId})`);
    if (c.status !== 200) block = `(a) CancelAfterHold ${t(c)} (Correlation ID ${c.correlationId})`;
    const el = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, [crit(CFG.o, CFG.d, CFG.reshopDays)], L.paxArray(b.pax));
    let rp, ex; const off = rs.status === 200 ? chooseOffer(rs.res) : null;
    if (off) { rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: off.offerId }); if (rp.status === 200) ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }); }
    const after = await retr(b); b.bookingStatus = after.status === 200 ? after.res?.bookingStatus : `Retrieve ${after.status} ${errOf(after).slice(0, 50)}`; save();
    const elOk = el.status === 409 || (el.status === 200 && el.res?.isChangeable === false) || rejected(el);
    const ok = elOk && rejected(rs) && (!rp || rejected(rp)) && (!ex || rejected(ex)) && tks(after).every(x => x.ticketStatus !== 'Booked');
    server ||= [el, rs, rp, ex].some(r => r && r.status >= 500); fail ||= !ok;
    parts.push(`(a) cancelled hold ${b.pnr}: CancelAfterHold ${t(c)}; Eligibility ${t(el)}${el.status === 200 ? ' isChangeable=' + el.res?.isChangeable : ''}; Reshop ${t(rs)}; Reprice ${rp ? t(rp) : 'not reachable (no Reshop ids)'}; Exchange ${ex ? t(ex) : 'not reachable'}; Retrieve ${after.status === 200 ? after.res?.bookingStatus : t(after)} -> ${ok ? 'rejected as expected' : 'NOT rejected as expected'}`);
    ev.push(c, el, rs, rp, ex, after);
    if (ex?.status === 200) { b.voided = false; await cleanup(b); } else save();
  }
  const v = await arrange('LIFE02B', id, { mode: 'Book', purpose: 'TC-LIFE-02 (b) voided ticketed PNR -> reissue attempts with pre-Void ids' });
  if (v.blocked) block = (block ? block + '; ' : '') + `(b) arrange stopped at ${v.blocked}`;
  else {
    const b = v.rec; L.setCase(id);
    const rs0 = await L.reshopFor(b, [crit(CFG.o, CFG.d, CFG.reshopDays)], L.paxArray(b.pax)); const off0 = rs0.status === 200 ? chooseOffer(rs0.res) : null;
    const rp0 = off0 ? await L.reprice({ responseId: rs0.res.responseId, selectedOfferId: off0.offerId }) : null;
    const cur = await retr(b); const live = tks(cur).filter(x => x.ticketStatus !== 'Voided');
    const vd = await L.voidTickets({ ...ord(b), voidTickets: live.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
    b.voided = vd.status === 200 && vd.res?.voided === true; b.voidCid = vd.correlationId; b.voidNote = `(Void ${vd.status} before the reissue attempts; Void reports ${[...new Set((vd.res?.voidedTickets || []).map(x => x.ticketStatus))].join('/')})`; note(b.key, `Void ${vd.status} (${vd.correlationId})`);
    const el = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, [crit(CFG.o, CFG.d, CFG.reshopDays)], L.paxArray(b.pax));
    const rp = off0 ? await L.reprice({ responseId: rs0.res.responseId, selectedOfferId: off0.offerId }) : null;
    const ex = rp0?.status === 200 ? await L.exchange({ responseId: rp0.res.responseId, selectedOfferId: rp0.res.selectedOffer.offerId }) : null;
    const after = await retr(b); b.bookingStatus = after.status === 200 ? after.res?.bookingStatus : `Retrieve ${after.status} ${errOf(after).slice(0, 50)}`; save();
    const elOk = el.status === 409 || (el.status === 200 && el.res?.isChangeable === false) || rejected(el);
    const ok = vd.status === 200 && elOk && rejected(rs) && (!rp || rejected(rp)) && (!ex || rejected(ex)) && tks(after).every(x => x.ticketStatus !== 'Booked');
    server ||= [el, rs, rp, ex].some(r => r && r.status >= 500); fail ||= !ok;
    if (vd.status !== 200) block = (block ? block + '; ' : '') + `(b) Void ${t(vd)} (Correlation ID ${vd.correlationId})`;
    parts.push(`(b) voided ticketed ${b.pnr}: pre-Void Reshop ${t(rs0)}, Reprice ${t(rp0)}; Void ${t(vd)}; then Eligibility ${t(el)}${el.status === 200 ? ' isChangeable=' + el.res?.isChangeable : ''}; Reshop ${t(rs)}; Reprice (pre-Void Reshop ids) ${rp ? t(rp) : 'not sent'}; Exchange (pre-Void Reprice ids) ${ex ? t(ex) : 'not sent'}; Retrieve ${after.status === 200 ? after.res?.bookingStatus + ', tickets ' + tks(after).map(x => x.ticketStatus).join('/') : t(after)} -> ${ok ? 'rejected as expected' : 'NOT rejected as expected'}`);
    ev.push(vd, el, rs, rp, ex, after);
    if (ex?.status === 200) { b.voided = false; await cleanup(b); } else save();
  }
  await runCase(st, id, async () => block && !parts.length ? BLOCKED(block)
    : server ? FAIL(`server error. ${parts.join(' || ')}`, { ev: evOf(ev) })
    : fail ? FAIL(parts.join(' || ') + (block ? ` || ${block}` : ''), { ev: evOf(ev), inferred: true })
    : block ? BLOCKED(`${block}. Done part: ${parts.join(' || ')}`) : PASS(parts.join(' || ')));
}

// ---------- TC-LIFE-03 / 04 / 05: extras bought before Book, then reissue ----------
async function extrasCase(id, key, opts, label) {
  const a = await arrange(key, id, { mode: 'Book', ...opts, purpose: `${id} ${label} before Book -> reissue` });
  if (a.blocked) { await runCase(st, id, async () => BLOCKED(`${label}: arrange stopped at ${a.blocked}`)); if (a.rec) await cleanup(a.rec); return; }
  const b = a.rec; L.setCase(id);
  const before = extras(a.ev.retrieveBook.res);
  const wanted = [...(a.seat?.picked || []).map(p => `seat ${p.cellCode} (${p.availability})`), ...(a.anc?.picked || []).map(p => `${p.category} ${p.serviceCode} ${p.price}`)];
  const c = await chain(b); const exX = c.ex?.status === 200 ? extras(c.ex.res) : null; const afterX = c.after ? extras(c.after.res) : null;
  const lost = (opts.seat && !before.seats.length ? ['seat'] : []).concat(opts.anc && !before.anc.length ? ['ancillaries'] : []);
  const txt = `selected ${wanted.join(', ')}. After Book: ${before.txt}. Chain: ${chainTxt(c)}. ${c.rp?.status === 200 ? 'Reprice ' + money(c.rp.res.selectedOffer) + '. ' : ''}${c.ex?.status === 200 ? 'Exchange ' + money(c.ex.res.selectedOffer) + '; Exchange response ' + exX.txt + '. ' : ''}${c.after ? `Retrieve after Exchange: ${segTxt(c.after.res)}; ${afterX.txt}` : ''}`;
  const evs = evOf(a.ev.getAncillary, a.ev.seatMap, a.ev.fareCheck, a.ev.book, a.ev.retrieveBook, c.el, c.rs, c.rp, c.ex, c.after);
  await runCase(st, id, async () => {
    const bad = [c.el, c.rs, c.rp, c.ex, c.after].find(r => r && r.status >= 500);
    if (bad) return FAIL(`server error (${t(bad)}). ${txt}`, { ev: evs, inferred: true });
    if (lost.length) return FAIL(`Book returned 200 but Retrieve does not show the ${lost.join(' and ')} that were sent. ${txt}`, { ev: evs, inferred: true });
    if (c.stop) {
      const r = c.stopCall; const named = /seat|ancill|service|emd|ssr|bag|meal|extra/i.test(bodyText(r));
      if (c.noOffer) return BLOCKED(`no ${CFG.cabin} offer on D+${CFG.reshopDays} in Reshop (${t(r)}, Correlation ID ${cidOf(r)}). ${txt}`);
      return named ? PASS(`outcome A (reissue blocked because of the extras): ${c.stop} ${t(r)}. ${txt}`) : FAIL(`${c.stop} rejected without naming the seat/ancillaries: ${t(r)} (Correlation ID ${cidOf(r)}). ${txt}`, { ev: evs, inferred: true });
    }
    const orph = [...(afterX?.orphans || []), ...(afterX?.emd || []).filter(e => !e.onOrder && /Booked/i.test(e.status)).map(e => `EMD ${e.service} still ${e.status} for a segment not in the order`)];
    const exTot = c.ex.res?.selectedOffer?.modifyPrice?.totalPayable?.amount, rpTot = c.rp.res?.selectedOffer?.modifyPrice?.totalPayable?.amount;
    const amt = (typeof exTot === 'number' && typeof rpTot === 'number' && Math.abs(exTot - rpTot) > 0.005) ? [`Exchange totalPayable ${exTot} differs from the Reprice quote ${rpTot}`] : [];
    if (c.after?.status !== 200) return FAIL(`Retrieve after the Exchange: ${t(c.after)}. ${txt}`, { ev: evs, inferred: true });
    // A carried seat must keep a seat assignment (seat number) on the new segment, not only a paid "Seat" service.
    const seatLost = opts.seat && before.seats.length && !afterX.seats.length && afterX.anc.some(x => /^Seat:/.test(x))
      ? [`seat ${before.seats.map(s => s.split(' ')[0]).join(',')} is no longer in passengersSelectedSeats after the Exchange; it is kept only as a paid Seat ancillary (${afterX.anc.filter(x => /^Seat:/.test(x)).join('; ')}) with no seat number`] : [];
    if (orph.length || amt.length || seatLost.length) return FAIL(`${[...seatLost, ...orph, ...amt].join('; ')}. ${txt}`, { ev: evs, inferred: true });
    const carried = (afterX.seats.length + afterX.anc.length) > 0;
    return PASS(`outcome B (reissued; extras ${carried ? 'carried to the new flight' : 'removed from the order'}). ${txt}`, carried ? undefined : 'extras dropped by the reissue (no seat/ancillary on the new flight)');
  });
  await cleanup(b);
  return { a, c, before, afterX };
}
if (want('TC-LIFE-03')) results.l3 = await extrasCase('TC-LIFE-03', 'LIFE03', { seat: true }, 'seat');
if (want('TC-LIFE-04')) results.l4 = await extrasCase('TC-LIFE-04', 'LIFE04', { anc: true }, 'paid baggage + meal');
if (want('TC-LIFE-05')) results.l5 = await extrasCase('TC-LIFE-05', 'LIFE05', { seat: true, anc: true }, 'seat + paid baggage + meal');

// ---------- TC-LIFE-06: post-reissue SeatMap / ancillaries ----------
if (want('TC-LIFE-06')) {
  const id = 'TC-LIFE-06'; const a = await arrange('LIFE06', id, { mode: 'Book', purpose: 'TC-LIFE-06 clean Book -> reissue -> post-reissue SeatMap/ancillaries' });
  if (a.blocked) await runCase(st, id, async () => BLOCKED(`arrange stopped at ${a.blocked}`));
  else {
    const b = a.rec; L.setCase(id); const c = await chain(b);
    if (c.stop) await runCase(st, id, async () => (c.stopCall.status >= 500 ? FAIL : BLOCKED)(`reissue chain stopped: ${chainTxt(c)} (Correlation ID ${cidOf(c.stopCall)})`, { ev: evOf(c.el, c.rs, c.rp, c.ex), inferred: true }));
    else {
      const newSegs = segList(c.after.res).map(s => s.txt);
      const sah = await api.seatAfterHold(ord(b));
      const sahSegs = sah.status === 200 ? Object.keys(sah.res?.seatMapDetails || {}).map(k => { const s = sah.res.flightSegments?.[k] || c.after.res.flightSegments?.[k]; return s ? `${s.origin}-${s.destination} ${String(s.departureDateTime).slice(0, 16)}` : `segment ${k.slice(0, 8)}`; }) : [];
      const seatCh = sah.status === 200 ? chooseSeats(sah.res) : null;
      // Post-order ancillary path: the V2 API has none (GetAncillary needs a shopping responseId/offerId). Try the order ids and the Exchange ids, record both.
      const gaOrder = await api.getAncillary({ ...L.idOf(b), responseId: null, selectedOfferId: null });
      const gaEx = c.ex.res?.responseId || c.ex.res?.selectedOffer?.offerId ? await api.getAncillary({ responseId: c.ex.res?.responseId ?? null, selectedOfferId: c.ex.res?.selectedOffer?.offerId ?? null, selectedBundles: null }) : null;
      const after2 = await retr(b);
      const okMap = sah.status === 200 && sahSegs.length > 0 && sahSegs.every(s => newSegs.includes(s));
      const txt = `reissued: ${chainTxt(c)}; Retrieve after: ${newSegs.join(' | ')}. SeatAfterHold ${t(sah)} (Correlation ID ${cidOf(sah)}): seat map for [${sahSegs.join(' | ') || 'none'}]${seatCh ? `, ${seatCh.picked.length} selectable seat(s) e.g. ${seatCh.picked[0].cellCode} (${seatCh.picked[0].availability})` : ''}. GetAncillary with the order ids ${t(gaOrder)} (Correlation ID ${cidOf(gaOrder)}); GetAncillary with the Exchange ids ${gaEx ? t(gaEx) + ' (Correlation ID ' + cidOf(gaEx) + ')' : 'not sent (Exchange returned no responseId)'}. The V2 API has no post-order seat or ancillary purchase call, so adding a seat/ancillary to the reissued order cannot be done. Retrieve: ${after2.status === 200 ? extras(after2.res).txt : t(after2)}`;
      await runCase(st, id, async () => {
        if ([sah, gaOrder, gaEx].some(r => r && r.status >= 500)) return FAIL(`server error. ${txt}`, { ev: evOf(c.ex, c.after, sah, gaOrder, gaEx), inferred: true });
        if (sah.status === 200 && !okMap) return FAIL(`SeatAfterHold on the reissued order does not show the new segment only. ${txt}`, { ev: evOf(c.ex, c.after, sah), inferred: true });
        return BLOCKED(`${okMap ? 'post-reissue seat map OK (new segment); ' : 'post-reissue seat map not available; '}post-order ancillary / seat purchase has no API path. ${txt}`);
      });
      results.l6 = { sah, gaOrder, gaEx };
    }
    await cleanup(b);
  }
}

// ---------- TC-LIFE-07: seat after the order (Hold -> SeatAfterHold -> BookAfterHold) -> reissue -> SeatAfterHold again ----------
if (want('TC-LIFE-07')) {
  const id = 'TC-LIFE-07'; const a = await arrange('LIFE07', id, { mode: 'Hold', purpose: 'TC-LIFE-07 Hold -> SeatAfterHold -> BookAfterHold with seat -> reissue -> SeatAfterHold' });
  if (a.blocked) await runCase(st, id, async () => BLOCKED(`arrange stopped at ${a.blocked}`));
  else {
    const b = a.rec; L.setCase(id);
    const sah1 = await api.seatAfterHold(ord(b)); const ch = sah1.status === 200 ? chooseSeats(sah1.res) : null;
    let seatStep = '', bah, bah2, seatBlocked = '';
    const pr = await L.pnrReprice(ord(b));
    if (ch) {
      const seatAnc = {}; for (const p of ch.picked) ((seatAnc[p.pax] ||= { setSegmentsAncillaries: {} }).setSegmentsAncillaries[p.seg] ||= []).push({ additionalServiceCategory: 'Seat', ancillaryCode: p.cellId, quantity: '1' });
      bah = await L.bookAfterHold({ ...ord(b), passengersSelectedAncillaries: seatAnc });
      seatStep = `BookAfterHold with seat ${ch.picked.map(p => p.cellCode).join(',')} as a Seat ancillary: ${t(bah)} (Correlation ID ${cidOf(bah)})`;
    } else seatBlocked = `SeatAfterHold on the held order: ${t(sah1)} (Correlation ID ${cidOf(sah1)})${sah1.status === 200 ? ', no available seat' : ''}`;
    if (!bah || bah.status !== 200) { bah2 = await L.bookAfterHold(ord(b)); seatStep += `${seatStep ? '; ' : ''}BookAfterHold without the seat: ${t(bah2)} (Correlation ID ${cidOf(bah2)})`; }
    const ticketedBy = bah?.status === 200 ? bah : bah2; setToken(b, ticketedBy);
    const r1 = await retr(b); b.tickets = tks(r1).map(x => ({ n: x.ticketNumber, s: x.ticketStatus, c: x.carrierCode })); b.mode = 'Hold->Ticket'; b.status = 'Ticketed'; b.bookingStatus = r1.res?.bookingStatus; save();
    note(b.key, `PnrReprice ${pr.status}; ${seatStep}`);
    const x1 = extras(r1.res);
    if (!tks(r1).length) {
      await runCase(st, id, async () => (ticketedBy?.status >= 500 ? FAIL : BLOCKED)(`could not ticket the held order: PnrReprice ${t(pr)}; ${seatStep}; ${seatBlocked}`, { ev: evOf(sah1, pr, bah, bah2, r1), inferred: true }));
    } else {
      if (bah?.status === 200 && !x1.seats.length) seatBlocked = `BookAfterHold accepted the seat (HTTP 200, Correlation ID ${cidOf(bah)}) but Retrieve shows no seat on the order`;
      else if (bah && bah.status !== 200) seatBlocked = `the API rejected the post-order seat: ${seatStep.split(';')[0]}`;
      const c = await chain(b); const x2 = c.after ? extras(c.after.res) : null;
      const sah2 = c.after ? await api.seatAfterHold(ord(b)) : null;
      const sah2Segs = sah2?.status === 200 ? Object.keys(sah2.res?.seatMapDetails || {}).map(k => { const s = sah2.res.flightSegments?.[k] || c.after.res.flightSegments?.[k]; return s ? `${s.origin}-${s.destination} ${String(s.departureDateTime).slice(0, 16)}` : `segment ${k.slice(0, 8)}`; }) : [];
      const newSegs = c.after ? segList(c.after.res).map(s => s.txt) : [];
      const re = sah2?.status === 200 ? chooseSeats(sah2.res) : null;
      const txt = `post-order seat map on the held order: ${t(sah1)}${ch ? ` (picked ${ch.picked.map(p => p.cellCode + ' ' + p.availability).join(', ')})` : ''}; PnrReprice ${t(pr)}; ${seatStep}. After ticketing: ${x1.txt}. Reissue: ${chainTxt(c)}${c.after ? `; Retrieve after: ${newSegs.join(' | ')}; ${x2.txt}` : ''}. SeatAfterHold after the reissue: ${sah2 ? t(sah2) + ' (Correlation ID ' + cidOf(sah2) + ') seat map for [' + (sah2Segs.join(' | ') || 'none') + ']' + (re ? `; ${re.picked.length} seat(s) selectable again, e.g. ${re.picked[0].cellCode}` : '') : 'not sent'}`;
      const evs = evOf(sah1, pr, bah, bah2, r1, c.el, c.rs, c.rp, c.ex, c.after, sah2);
      await runCase(st, id, async () => {
        const bad = [sah1, pr, bah2, c.el, c.rs, c.rp, c.ex, c.after, sah2].find(r => r && r.status >= 500);
        if (bad) return FAIL(`server error (${t(bad)}). ${txt}`, { ev: evs, inferred: true });
        if (c.stop) return c.noOffer ? BLOCKED(`no offer on D+${CFG.reshopDays}. ${txt}`) : FAIL(`reissue stopped at ${c.stop}: ${t(c.stopCall)}. ${txt}`, { ev: evs, inferred: true });
        if (x2.orphans.length) return FAIL(`${x2.orphans.join('; ')}. ${txt}`, { ev: evs, inferred: true });
        if (sah2?.status === 200 && !(sah2Segs.length && sah2Segs.every(s => newSegs.includes(s)))) return FAIL(`SeatAfterHold after the reissue does not show the new segment. ${txt}`, { ev: evs, inferred: true });
        if (seatBlocked) return BLOCKED(`seat could not be added after the order: ${seatBlocked}. Rest of the flow: ${txt}`);
        if (sah2?.status !== 200) return BLOCKED(`seat map after the reissue not available: ${txt}`);
        return PASS(txt);
      });
    }
    await cleanup(b);
  }
}
save();
const ids = Object.keys(st.results).filter(k => k.startsWith('TC-LIFE')).sort();
console.log('\nTC-LIFE results:'); for (const k of ids) console.log(st.results[k].status.padEnd(8), k, '::', L.maskText(st.results[k].note).slice(0, 300));
const left = Object.values(st.bookings).filter(b => b.key.startsWith('LIFE') && !b.voided);
console.log(left.length ? `ACTIVE LIFE PNRs LEFT: ${left.map(b => b.key + ' ' + b.pnr).join(', ')}` : 'All LIFE PNRs voided/cancelled.');
