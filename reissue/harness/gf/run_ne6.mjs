// Gulf Air (GF) Reissue / Exchange QA suite + story-driven bug hunt on the ne6 Container App (2026-12-14).
// Coverage source: ADO User Story #66441 (Oman Air Reissue) test-case CSVs and its 27 child bugs, applied to Gulf Air.
// One fresh PNR per booking; every PNR is voided (or hold-cancelled) at the end of its case. Raw evidence, credentials redacted (lib.mask).
// usage: NDC_API_KEY=... NDC_BASE=<ne6 container> NDC_SUPPLIER=GulfAir NDC_SELECTOR=UAE node run_ne6.mjs <caseId|group|all|void>[,..] [outRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2] || 'all';
const ROOT = path.resolve(process.argv[3] || '../../../retests/gulfair_reissue_ne6_2026-12-14');
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', 'gf_ne6_state.json');
process.env.NDC_LOG ||= path.join(ROOT, '_run_calls.jsonl');
const L = await import('../lib.mjs');
const RUN_DATE = new Date().toISOString().slice(0, 10);
const st = L.loadState(); st.bookings ||= {};
const TIMING = path.join(ROOT, '_timing.jsonl');
const tlog = (o) => fs.appendFileSync(TIMING, JSON.stringify({ ...o, at: new Date().toISOString() }) + '\n');
const SEL = L.SELECTOR; // UAE (AED). EGY books fail (CAP-02), KSA used in POS-16.

// ---------- formatting helpers ----------
const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const jSegs = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).map(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const fl = (s) => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`;
const itin = (res, o) => segsOf(res, o).map(fl).join(' | ');
const flKey = (res, o) => segsOf(res, o).map(s => `${String(s.marketingFlightNumber).replace(/^0+/, '')}@${String(s.departureDateTime).slice(0, 16)}`).join('+');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const errOf = (r) => { const b = r?.res || {}; if (typeof b !== 'object') return String(b).slice(0, 200); return [b.errorCode ?? b.ErrorCode, b.errorMessage ?? b.ErrorMessage, ...(b.context || b.Context || []).map(c => `${c.name ?? c.Name}: ${c.value ?? c.Value}`), ...(b.errors ? [JSON.stringify(b.errors)] : [])].filter(Boolean).join(' | ').slice(0, 300); };
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const fam = (res, o) => res?.priceClasses?.[o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName || o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId || '';
const hasRaw = (r) => { const b = r?.res || {}; return typeof b === 'object' && ['OriginalSupplierRequest', 'OriginalSupplierResponse', 'originalSupplierRequest', 'originalSupplierResponse'].some(k => b[k] != null && b[k] !== ''); };
const is4xx = (r) => r.status >= 400 && r.status < 500;
const isClient = (r) => r.status === 400 || r.status === 404 || r.status === 422;
const A = L.amt, eq = L.eq2;
const dec2 = (x) => typeof x !== 'number' || L.decOk(x);
const allAmounts = (obj, out = []) => { if (obj && typeof obj === 'object') { if ('amount' in obj && 'currency' in obj) out.push(obj.amount); else for (const v of Object.values(obj)) allAmounts(v, out); } return out; };
const sum = (a) => L.r2(a.reduce((x, y) => x + (Number(y) || 0), 0));
const one = (o, d, date) => [{ origin: o, destination: d, date }];

// ---------- cases metadata ----------
const CASES = {};
const def = (id, phase, cat, title, csv, bugs, fn) => { CASES[id] = { id, phase, cat, title, csv, bugs, fn }; };

// ---------- evidence ----------
class Ev {
  constructor(c) { this.c = c; this.id = c.id; this.dir = path.join(ROOT, this.id); fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; this.pnrs = []; this.checks = []; }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${(label || ep).replace(/[^\w.+-]+/g, '_')}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: rec.req?.supplier ?? L.SUPPLIER, credentialsSelector: rec.req?.credentialsSelector ?? SEL,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': rec.contentType || 'application/json', 'Client-Id': rec.reqHeaders?.['Client-Id'] ?? '<absent>', CorrelationId: rec.correlationId, 'x-api-key': rec.reqHeaders?.['x-api-key'] === '<absent>' ? '<absent>' : '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken, agency/agent ids, supplier security header).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, ep, status: rec.status, cid: rec.correlationId, file, at: rec.at, ms: rec.ms, raw: hasRaw(rec) });
    console.log(`  ${file} HTTP ${rec.status} ${rec.ms}ms cid ${rec.correlationId}${rec.status >= 400 ? ' ' + errOf(rec).slice(0, 160) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log('  >', s); }
  // one graded assertion; verdict PASS | FAIL | BLOCKED | INFO
  check(endpoint, category, name, verdict, detail, ref = '') { this.checks.push({ endpoint, category, name, verdict, detail: String(detail).slice(0, 600), ref }); console.log(`  [${verdict}] ${endpoint}/${category}: ${name} :: ${String(detail).slice(0, 220)}`); return verdict === 'PASS'; }
  ok(endpoint, category, name, cond, detail, ref) { return this.check(endpoint, category, name, cond ? 'PASS' : 'FAIL', detail, ref); }
  finish(verdict, summary) {
    const c = this.c;
    const md = [`# ${this.id} - ${c.title}`, '', `- Run date: ${RUN_DATE}, environment ne6 Container App (${L.BASE}), supplier ${L.SUPPLIER}, default selector ${SEL}`,
      `- Category: ${c.cat}; #66441 test cases: ${c.csv.join(', ') || '-'}; #66441 bug patterns: ${c.bugs.join(', ') || '-'}`,
      `- **Verdict: ${verdict}**`, `- ${summary}`, `- PNRs: ${this.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided/cancelled' : 'STILL ACTIVE'})`).join(', ') || 'none'}`, '',
      '## Checks', '', '| # | Endpoint | Category | Check | Verdict | Detail |', '|---|---|---|---|---|---|',
      ...this.checks.map((k, i) => `| ${i + 1} | ${k.endpoint} | ${k.category} | ${k.name}${k.ref ? ` (${k.ref})` : ''} | ${k.verdict} | ${k.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} |`), '',
      '## Chain', '', '| # | Step | Endpoint | HTTP | ms | Correlation ID | File |', '|---|---|---|---|---|---|---|',
      ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.ms} | ${r.cid} | ${r.file} |`), '', '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ id: this.id, title: c.title, phase: c.phase, category: c.cat, csv: c.csv, bugs: c.bugs, env: L.BASE, date: RUN_DATE, verdict, summary,
      pnrs: this.pnrs.map(({ retrieve0, bookingToken, ...p }) => p), checks: this.checks, rows: this.rows, obs: this.obs }, null, 1));
    console.log(`VERDICT ${this.id}: ${verdict} :: ${summary}`);
  }
}

// ---------- booking ----------
const post = (sel, route, body, opts) => L.call('POST', route, { supplier: L.SUPPLIER, credentialsSelector: sel, ...body }, opts);
const isAvail = (v) => typeof v === 'string' && v.startsWith('Available') && v !== 'AvailableAferReservation';
function chooseSeats(res) {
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
function chooseAncillaries(res, cats = ['Baggage', 'Meal']) {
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

// Search -> FareConfirm -> AddPassengerDetails -> [GetAncillary] -> [SeatMap] -> [FareCheck] -> Book|Hold -> Retrieve
async function book(ev, { pax = { ADT: 1 }, journeys = [['DXB', 'BAH', L.dplus(30)]], label = '', sel = SEL, cabin = /^ECONOMY/i, family = /SMART/i, segs = 1, mode = 'Book', seat = false, anc = false } = {}) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await post(sel, 'api/v2/FlightSearch/Search', { searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), `${label}Search`);
  if (s.status !== 200 || !s.res?.offers?.length) { ev.note(`${label}Search failed: ${t(s)}`); return { blocked: `Search ${t(s)}` }; }
  const own = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'GF') && cabin.test(L.cabinOf(o)) && jSegs(s.res, o).every(j => j.length === segs));
  const offer = own.find(o => family.test(fam(s.res, o))) || own[0] || s.res.offers[0];
  ev.note(`${label}offer ${nm(offer.priceDetails?.totalAmount)} ${L.cabinOf(offer)} ${L.rbdOf(offer)} ${fam(s.res, offer)} canBeHeld ${offer.canBeHeld}: ${itin(s.res, offer)}`);
  const fc = ev.save(await post(sel, 'api/v2/FlightSearch/FareConfirm', { responseId: s.res.responseId, selectedOfferId: offer.offerId }), `${label}FareConfirm`); if (fc.status !== 200) return { blocked: `FareConfirm ${t(fc)}` };
  const pp = L.buildPax(pax, pax.INF ? 'QA' : 'Automation'); // TPConnects: adult+infant with the same surname must stay <= 57 chars
  if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }
  const ap = ev.save(await post(sel, 'api/v2/Passenger/AddPassengerDetails', { responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), `${label}AddPassengerDetails`); if (ap.status !== 200) return { blocked: `AddPassengerDetails ${t(ap)}` };
  let ids = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId }; let fcReq = false; const extra = {};
  if (anc) {
    const ga = ev.save(await post(sel, 'api/v2/Ancillary/GetAncillary', { ...ids, selectedBundles: null }), `${label}GetAncillary`); if (ga.status !== 200) return { blocked: `GetAncillary ${t(ga)}`, stepCall: ga };
    const ch = chooseAncillaries(ga.res); if (!ch) return { blocked: 'GetAncillary 200 but no Baggage or Meal ancillary offered', stepCall: ga };
    extra.anc = ch; ids = { responseId: ga.res.responseId || ids.responseId, selectedOfferId: ga.res.offerId || ids.selectedOfferId }; fcReq ||= !!ga.res.isFareCheckRequired;
    ev.note(`${label}ancillaries chosen: ${ch.picked.map(p => `${p.category}:${p.serviceCode} ${p.price}`).join(', ')}`);
  }
  if (seat) {
    const sm = ev.save(await post(sel, 'api/v2/SeatMap/Seat', { ...ids, selectedBundles: null }), `${label}SeatMap`); if (sm.status !== 200) return { blocked: `SeatMap ${t(sm)}`, stepCall: sm };
    const ch = chooseSeats(sm.res); if (!ch) return { blocked: 'SeatMap 200 but no available seat', stepCall: sm };
    extra.seat = ch; fcReq ||= !!sm.res.isFareCheckRequired;
    ev.note(`${label}seat chosen: ${ch.picked.map(p => `${p.cellCode} (${p.availability})`).join(', ')}`);
  }
  const selx = { passengersSelectedAncillaries: extra.anc?.sel ?? null, passengersSelectedSeats: extra.seat?.sel ?? null };
  if ((anc || seat) && fcReq) {
    const fk = ev.save(await post(sel, 'api/v2/Ancillary/FareCheck', { ...ids, ...selx }), `${label}FareCheck`); if (fk.status !== 200) return { blocked: `FareCheck ${t(fk)}`, stepCall: fk };
    ids = { responseId: fk.res.responseId || ids.responseId, selectedOfferId: fk.res.selectedOffer?.offerId || fk.res.offerId || ids.selectedOfferId };
  }
  const b = ev.save(await post(sel, `api/v2/FlightBooking/${mode}`, { ...ids, selectedBundles: null, ...(anc || seat ? selx : {}) }), `${label}${mode}`);
  if (b.status !== 200 || !b.res?.pnr) { ev.note(`${label}${mode} failed: ${t(b)}`); return { blocked: `${mode} ${t(b)}`, bookCall: b }; }
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr ?? '', bookingToken: b.res.bookingToken, surName: pp.surName, pax, journeys, sel, mode, createdAt: new Date().toISOString(), voided: false, case: ev.id, bookCid: b.correlationId, offerFamily: fam(s.res, offer), cabin: L.cabinOf(offer) };
  st.bookings[`${ev.id}#${bk.pnr}`] = bk; L.saveState(st); ev.pnrs.push(bk);
  ev.note(`${label}PNR ${bk.pnr} / gdsPNR "${bk.gdsPNR}" (${mode}, ${sel}); tickets ${tk(b.res) || 'none'}`);
  const r = ev.save(await post(sel, 'api/v2/FlightBooking/Retrieve', { ...L.idOf(bk), surName: bk.surName }), `${label}Retrieve`); bk.retrieve0 = r.res;
  bk.cur = L.cur(r.res?.selectedOffer?.priceDetails?.totalAmount) || L.cur(offer.priceDetails?.totalAmount);
  return { bk, bookCall: b, extra, search: s, offer };
}
const ids = (bk) => L.idOf(bk);
async function E(ev, bk, label = 'Eligibility', body = ids(bk), sel = bk.sel) { return ev.save(await post(sel, 'api/v2/Reissue/Eligibility', body), label); }
async function RS(ev, bk, crit, label = 'Reshop', { pax = bk.pax, sel = bk.sel, body } = {}) { return ev.save(await post(sel, 'api/v2/Reissue/Reshop', body ?? { ...ids(bk), searchCriteria: crit, passengers: L.paxArray(pax) }), label); }
async function RP(ev, sel, responseId, offerId, label = 'Reprice') { return ev.save(await post(sel, 'api/v2/Reissue/Reprice', { responseId, selectedOfferId: offerId }), label); }
async function EX(ev, sel, responseId, offerId, label = 'Exchange') { return ev.save(await post(sel, 'api/v2/Reissue/Exchange', { responseId, selectedOfferId: offerId }), label); }
async function RT(ev, bk, label = 'Retrieve') { return ev.save(await post(bk.sel, 'api/v2/FlightBooking/Retrieve', { ...ids(bk), surName: bk.surName }), label); }

async function voidBooking(ev, bk, inChain = false) {
  if (bk.mode === 'Hold' && !bk.ticketed) {
    const c = await post(bk.sel, 'api/v2/FlightBooking/CancelAfterHold', { ...ids(bk), surName: bk.surName });
    const r2 = await post(bk.sel, 'api/v2/FlightBooking/Retrieve', { ...ids(bk), surName: bk.surName });
    bk.voided = c.status === 200 || /cancel/i.test(r2.res?.bookingStatus || '') || /CANCELLED/i.test(errOf(r2));
    if (inChain) { ev.save(c, 'CancelAfterHold'); ev.save(r2, 'Retrieve_AfterCancel'); }
    else fs.writeFileSync(path.join(ev.dir, `Cleanup_CancelAfterHold_${bk.pnr}_req_res.json`), JSON.stringify({ note: 'Cleanup, not part of the test chain', cancel: L.mask(c), retrieveAfter: L.mask(r2) }, null, 2));
    ev.note(`cleanup ${bk.pnr}: CancelAfterHold ${c.status} cid ${c.correlationId}; ${bk.voided ? 'CANCELLED' : 'STILL ACTIVE'}${c.status >= 400 ? ' ' + errOf(c) : ''}`);
    L.saveState(st); return { v: c, r2 };
  }
  const r = await post(bk.sel, 'api/v2/FlightBooking/Retrieve', { ...ids(bk), surName: bk.surName });
  const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided');
  let v = null;
  const vbody = { ...ids(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode || 'GF' })) };
  if (open.length && !inChain && bk.exchanged) { v = await post(bk.sel, 'api/v2/FlightBooking/Void', vbody); if (v.status !== 200) { await new Promise(r => setTimeout(r, 20000)); const v2 = await post(bk.sel, 'api/v2/FlightBooking/Void', vbody); ev.note(`cleanup ${bk.pnr}: first Void ${v.status} (cid ${v.correlationId}), retry after 20 s ${v2.status} (cid ${v2.correlationId})`); v = v2; } }
  else if (open.length) v = await post(bk.sel, 'api/v2/FlightBooking/Void', { ...ids(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
  const r2 = await post(bk.sel, 'api/v2/FlightBooking/Retrieve', { ...ids(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(x => x.ticketStatus !== 'Voided');
  const gone = /PREVIOUSLY CANCELLED|cancel/i.test(errOf(r2) + ' ' + (r2.res?.bookingStatus || ''));
  bk.voided = (v?.status === 200 && (v.res?.voided === true || left.length === 0)) || (!open.length && gone) || (r.status >= 400 && /PREVIOUSLY CANCELLED/i.test(errOf(r)));
  if (inChain) { ev.save(r, 'Retrieve_BeforeVoid'); if (v) ev.save(v, 'Void'); ev.save(r2, 'Retrieve_AfterVoid'); }
  else fs.writeFileSync(path.join(ev.dir, `Cleanup_Void_${bk.pnr}_req_res.json`), JSON.stringify({ note: 'Cleanup, not part of the test chain', retrieveBefore: L.mask(r), void: L.mask(v), retrieveAfter: L.mask(r2) }, null, 2));
  ev.note(`cleanup ${bk.pnr}: Void ${v ? v.status : 'n/a'} cid ${v?.correlationId ?? '-'} ${v?.status === 200 ? JSON.stringify(v.res?.voidedTickets?.map(x => x.ticketNumber + ':' + x.ticketStatus)) : ''}; Retrieve after: ${t(r2).slice(0, 120)}; ${bk.voided ? 'VOIDED' : 'STILL ACTIVE'}${v && v.status >= 400 ? ' ' + errOf(v) : ''}`);
  L.saveState(st); return { v, r2, r };
}

// ---------- reusable response checks (from #66441 child bugs) ----------
function chkReshop(ev, rs, bk, crit, { tag = '' } = {}) {
  const offers = rs.res?.offers || []; if (rs.status !== 200 || !offers.length) { ev.check('Reshop', 'Positive', `${tag}Reshop returns offers`, rs.status === 200 ? 'FAIL' : 'FAIL', `${t(rs)}; ${offers.length} offers`, 'TC-RI-SEARCH-POS'); return false; }
  ev.check('Reshop', 'Positive', `${tag}Reshop returns offers`, 'PASS', `${offers.length} offers (cid ${rs.correlationId})`, 'TC-RI-SEARCH-POS');
  const decBad = offers.filter(o => !allAmounts(o).every(dec2)); ev.ok('Reshop', 'Boundary', `${tag}amounts have at most 2 decimals`, !decBad.length, `${decBad.length}/${offers.length} offers with >2 decimals`, '#78794');
  const recBad = [], wpBad = [], pfbBad = [], curBad = [];
  for (const o of offers) { const m = o.modifyPrice || {};
    if (!eq(A(m.baseDifference) + A(m.taxDifference) + A(m.penalty), A(m.totalPayable))) recBad.push(`${A(m.baseDifference)}+${A(m.taxDifference)}+${A(m.penalty)}!=${A(m.totalPayable)}`);
    if (m.totalPayableWithoutPenalty && !eq(A(m.baseDifference) + A(m.taxDifference), A(m.totalPayableWithoutPenalty))) wpBad.push(`${A(m.baseDifference)}+${A(m.taxDifference)}!=${A(m.totalPayableWithoutPenalty)}`);
    const pf = m.passengerFareBreakdown || []; const s1 = sum(pf.map(p => A(p.paxTotalAmount))), s2 = sum(pf.map(p => A(p.paxTotalAmount) * (p.passengerQuantity || 1)));
    if (pf.length && !eq(s1, A(m.totalPayable)) && !eq(s2, A(m.totalPayable))) pfbBad.push(`pax sum ${s1}/${s2} vs ${A(m.totalPayable)}`);
    const cs = new Set((JSON.stringify(o).match(/"currency":"(\w+)"/g) || []).map(x => x.slice(12, -1))); if (bk.cur && [...cs].some(c => c !== bk.cur)) curBad.push([...cs].join('/'));
  }
  ev.ok('Reshop', 'Business Rule', `${tag}modifyPrice baseDifference+taxDifference+penalty = totalPayable`, !recBad.length, recBad.length ? `${recBad.length} offers: ${recBad.slice(0, 3).join('; ')}` : `all ${offers.length} offers reconcile`, '#78792 / TC-RI-PRICING-BIZ-04');
  ev.ok('Reshop', 'Business Rule', `${tag}baseDifference+taxDifference = totalPayableWithoutPenalty`, !wpBad.length, wpBad.length ? `${wpBad.length} offers: ${wpBad.slice(0, 3).join('; ')}` : 'reconciles', '#68628');
  ev.ok('Reshop', 'Business Rule', `${tag}per-passenger lines add up to totalPayable`, !pfbBad.length, pfbBad.length ? pfbBad.slice(0, 3).join('; ') : 'reconciles', 'TC-RI-PRICING-BIZ-05');
  ev.ok('Reshop', 'Business Rule', `${tag}all amounts in the booking currency ${bk.cur}`, !curBad.length, curBad.length ? `${curBad.length} offers in ${curBad[0]}` : `all ${bk.cur}`, '#68543 / TC-RI-PRICING-BIZ-12');
  if (crit) { // route/date match
    const bad = offers.filter(o => { const js = jSegs(rs.res, o); return crit.some(c => !js.some(j => j.length && j[0].origin === c.origin && j[j.length - 1].destination === c.destination && String(j[0].departureDateTime).slice(0, 10) === c.date.slice(0, 10))); }); // partial-change offers carry the whole itinerary
    ev.ok('Reshop', 'Response field', `${tag}offers match requested route and date`, !bad.length, bad.length ? `${bad.length}/${offers.length} offers off-route/date, e.g. ${itin(rs.res, bad[0])}` : `all on ${crit.map(c => `${c.origin}-${c.destination} ${c.date.slice(0, 10)}`).join(' / ')}`, '#68865 / TC-RI-SEARCH-POS-01');
  }
  const refs = offers.flatMap(o => (o.passengerFareBreakdown || []).flatMap(p => p.segmentDetails || []));
  const pcMiss = refs.filter(s => !s.priceClassRefId || !rs.res.priceClasses?.[s.priceClassRefId]).length, bgMiss = refs.filter(s => s.baggageDetailsRefId && !rs.res.baggageDetails?.[s.baggageDetailsRefId]).length, bgNull = refs.filter(s => !s.baggageDetailsRefId).length;
  ev.ok('Reshop', 'Response field', `${tag}priceClass / baggage references resolve`, !pcMiss && !bgMiss, `priceClassRefId unresolved ${pcMiss}/${refs.length}, baggageDetailsRefId dangling ${bgMiss}/${refs.length}, null ${bgNull}/${refs.length}; priceClasses ${Object.keys(rs.res.priceClasses || {}).length}, baggageDetails ${Object.keys(rs.res.baggageDetails || {}).length}`, '#68545');
  const hasRules = offers.some(o => o.rulesAndPenalties || o.penalties || o.fareRules) || rs.res.rulesAndPenalties;
  ev.check('Reshop', 'Business Rule', `${tag}exchange penalty text returned (rulesAndPenalties)`, hasRules ? 'PASS' : 'FAIL', hasRules ? 'present' : `no rulesAndPenalties/penalty text on any of ${offers.length} offers (offer keys: ${Object.keys(offers[0]).join(',')})`, '#69240 / TC-RI-PRICING-BIZ-01');
  const byFam = {}; for (const o of offers) (byFam[fam(rs.res, o)] ||= new Set()).add(A(o.modifyPrice?.penalty));
  const mixed = Object.entries(byFam).filter(([, s]) => s.size > 1);
  ev.ok('Reshop', 'Business Rule', `${tag}one fare family carries one change penalty`, !mixed.length, Object.entries(byFam).map(([f, s]) => `${f}: ${[...s].join('/')}`).join('; '), '#78793');
  return true;
}
function pdRecon(pd) { const issues = []; if (!pd) return ['priceDetails missing'];
  if (!eq(A(pd.totalBaseAmount) + A(pd.totalTaxAmount), A(pd.totalAmount))) issues.push(`base ${A(pd.totalBaseAmount)} + tax ${A(pd.totalTaxAmount)} != total ${A(pd.totalAmount)}`);
  if ((pd.taxesAndFees || []).length && !eq(sum(pd.taxesAndFees.map(x => A(x.amount))), A(pd.totalTaxAmount))) issues.push(`taxesAndFees sum ${sum(pd.taxesAndFees.map(x => A(x.amount)))} != totalTaxAmount ${A(pd.totalTaxAmount)}`);
  return issues; }
function chkReprice(ev, rp, rs, offer, tag = '') {
  if (rp.status !== 200) { ev.check('Reprice', 'Positive', `${tag}Reprice 200`, 'FAIL', t(rp), 'TC-RI-REVIEW-POS-01'); return false; }
  ev.check('Reprice', 'Positive', `${tag}Reprice 200`, 'PASS', `cid ${rp.correlationId}`, 'TC-RI-REVIEW-POS-01');
  const so = rp.res.selectedOffer || {};
  ev.ok('Reprice', 'Response field', `${tag}repriced flights equal the selected Reshop offer`, flKey(rp.res, so) === flKey(rs.res, offer), `reshop ${flKey(rs.res, offer)} / reprice ${flKey(rp.res, so)}`, 'TC-RI-REVIEW-VAL-01');
  ev.ok('Reprice', 'Business Rule', `${tag}repriced totalPayable equals Reshop totalPayable`, eq(A(so.modifyPrice?.totalPayable), A(offer.modifyPrice?.totalPayable)), `reshop ${A(offer.modifyPrice?.totalPayable)} / reprice ${A(so.modifyPrice?.totalPayable)}`, 'TC-RI-REVIEW-BND-01');
  const iss = pdRecon(so.priceDetails); ev.ok('Reprice', 'Business Rule', `${tag}priceDetails reconcile (base+tax=total, taxes sum)`, !iss.length, iss.join('; ') || 'reconciles', '#68700');
  return true;
}
function chkExchange(ev, ex, rp, bk, before, tag = '') {
  if (ex.status !== 200) { ev.check('Exchange', 'Positive', `${tag}Exchange 200`, 'FAIL', t(ex), 'TC-RI-COMMIT-POS-01'); return false; }
  ev.check('Exchange', 'Positive', `${tag}Exchange 200`, 'PASS', `cid ${ex.correlationId}; tickets ${tk(ex.res)}`, 'TC-RI-COMMIT-POS-01');
  const oldT = L.tickets(before).map(x => x.ticketNumber), newT = L.tickets(ex.res).map(x => x.ticketNumber);
  ev.ok('Exchange', 'Response field', `${tag}new ticket numbers returned and different from the original`, newT.length && newT.every(n => n && !oldT.includes(n)), `before ${oldT.join(',')} / exchange ${newT.join(',') || 'none'}`, '#68830');
  ev.ok('Exchange', 'Response field', `${tag}voidCapability present`, ex.res.voidCapability != null, `voidCapability ${JSON.stringify(ex.res.voidCapability)}`, '#68540');
  ev.ok('Exchange', 'Response field', `${tag}creationDate and ticketingDate present`, !!ex.res.creationDate && !!ex.res.ticketingDate, `creationDate ${ex.res.creationDate}, ticketingDate ${ex.res.ticketingDate}`, '#68542');
  const pd = ex.res.selectedOffer?.priceDetails; const iss = pdRecon(pd);
  const pf = ex.res.selectedOffer?.passengerFareBreakdown || []; const s1 = sum(pf.map(p => A(p.paxTotalAmount))), s2 = sum(pf.map(p => A(p.paxTotalAmount) * (p.passengerQuantity || 1)));
  if (pf.length && !eq(s1, A(pd?.totalAmount)) && !eq(s2, A(pd?.totalAmount))) iss.push(`passenger totals ${s1}/${s2} != total ${A(pd?.totalAmount)}`);
  ev.ok('Exchange', 'Business Rule', `${tag}Exchange priceDetails reconcile`, !iss.length, iss.join('; ') || `base ${A(pd?.totalBaseAmount)} + tax ${A(pd?.totalTaxAmount)} = ${A(pd?.totalAmount)} ${L.cur(pd?.totalAmount)}`, '#69242 / #79402');
  const so = ex.res.selectedOffer || {}; const rso = rp.res?.selectedOffer || {};
  const fnE = segsOf(ex.res, so).map(s => s.marketingFlightNumber).join('+'), fnR = segsOf(rp.res, rso).map(s => s.marketingFlightNumber).join('+');
  ev.ok('Exchange', 'Response field', `${tag}flight number format same as Reshop/Reprice`, fnE === fnR, `reprice marketingFlightNumber "${fnR}" / exchange "${fnE}"`, 'TC-RI-SEARCH-VAL-03');
  const tks = L.tickets(ex.res); ev.ok('Exchange', 'Response field', `${tag}tickets carry carrierCode and ticketStatus`, tks.length && tks.every(x => x.carrierCode && x.ticketStatus), JSON.stringify(ex.res.tickets).slice(0, 200), 'TC-RI-COMMIT-POS-01');
  ev.ok('Exchange', 'Response field', `${tag}Exchange selectedOffer flights equal the repriced offer`, flKey(ex.res, so) === flKey(rp.res, rso), `reprice ${flKey(rp.res, rso)} / exchange ${flKey(ex.res, so)}`, '#80983');
  if (so.modifyPrice) ev.ok('Exchange', 'Business Rule', `${tag}Exchange payable equals the repriced payable`, eq(A(so.modifyPrice.totalPayable), A(rso.modifyPrice?.totalPayable)), `reprice ${A(rso.modifyPrice?.totalPayable)} / exchange ${A(so.modifyPrice.totalPayable)}`, '#80983');
  const curs = [...new Set((JSON.stringify(ex.res).match(/"currency":"(\w+)"/g) || []).map(x => x.slice(12, -1)))];
  ev.ok('Exchange', 'Business Rule', `${tag}Exchange currency equals booking currency ${bk.cur}`, curs.every(c => c === bk.cur), `currencies ${curs.join(',')}`, '#68543');
  const refs = (so.passengerFareBreakdown || []).flatMap(p => p.segmentDetails || []);
  const dang = refs.filter(s => (s.baggageDetailsRefId && !ex.res.baggageDetails?.[s.baggageDetailsRefId]) || (s.priceClassRefId && !ex.res.priceClasses?.[s.priceClassRefId]));
  ev.ok('Exchange', 'Response field', `${tag}Exchange baggage/priceClass references resolve`, !dang.length, `${dang.length}/${refs.length} dangling`, '#68545');
  return true;
}
const fmtKind = (s) => String(s || '').replace(/\d/g, 'd');
function chkAfter(ev, r2, bk, before, crit, ex, tag = '') {
  if (r2.status !== 200) { ev.check('Retrieve (post-exchange)', 'Integration', `${tag}Retrieve after Exchange 200`, 'FAIL', t(r2), 'TC-RI-RETRIEVE-INT-01'); return; }
  const segs = Object.values(r2.res.flightSegments || {}); const segs0 = Object.values(before?.flightSegments || {});
  const want = crit.map(c => `${c.origin}-${c.destination} ${c.date.slice(0, 10)}`);
  const js = Object.values(r2.res.journeys || {}).map(j => (j.segmentRefIds || []).map(s => r2.res.flightSegments?.[s]).filter(Boolean));
  const have = js.map(j => `${j[0]?.origin}-${j[j.length - 1]?.destination} ${String(j[0]?.departureDateTime).slice(0, 10)}`);
  ev.ok('Retrieve (post-exchange)', 'Integration', `${tag}itinerary shows the new flights`, want.every(w => have.includes(w)), `want ${want.join(' / ')}; have ${have.join(' / ')}`, 'TC-RI-RETRIEVE-INT-01');
  const t0 = L.tickets(before), t1 = L.tickets(r2.res); const exT = L.tickets(ex?.res).map(x => x.ticketNumber);
  ev.ok('Retrieve (post-exchange)', 'Integration', `${tag}ticket count unchanged and tickets are the new ones`, t1.length === t0.length && (!exT.length || t1.every(x => exT.includes(x.ticketNumber))), `before ${tk(before)} / after ${tk(r2.res)} / exchange ${exT.join(',')}`, 'TC 79642 / TC-RI-RETRIEVE-INT-01');
  ev.check('Retrieve (post-exchange)', 'Response field', `${tag}voidCapability on the reissued booking`, r2.res.voidCapability && r2.res.voidCapability !== 'None' ? 'PASS' : 'FAIL', `voidCapability ${JSON.stringify(r2.res.voidCapability)}`, '#68627');
  ev.ok('Retrieve (post-exchange)', 'Response field', `${tag}date-time format unchanged by the reissue`, fmtKind(segs[0]?.departureDateTime) === fmtKind(segs0[0]?.departureDateTime), `before ${segs0[0]?.departureDateTime} / after ${segs[0]?.departureDateTime}`, '#68863');
  const pd = r2.res.selectedOffer?.priceDetails; const iss = pdRecon(pd);
  ev.ok('Retrieve (post-exchange)', 'Business Rule', `${tag}Retrieve priceDetails reconcile`, !iss.length, iss.join('; ') || `total ${nm(pd?.totalAmount)} (before ${nm(before?.selectedOffer?.priceDetails?.totalAmount)})`, 'TC-RI-PRICING-BIZ-11');
}
// full positive exchange chain on a booking; returns {rs, offer, rp, ex, r2}
async function exchangeChain(ev, bk, crit, { pick = (rs) => rs.res.offers[0], tag = '', pax } = {}) {
  const before = (await RT(ev, bk, `${tag}Retrieve_BeforeReissue`)).res;
  const e = await E(ev, bk, `${tag}Eligibility`); ev.ok('Eligibility', 'Positive', `${tag}ticketed booking is changeable`, e.status === 200 && e.res?.isChangeable === true, `${t(e)} ${JSON.stringify(e.res).slice(0, 120)}`, 'TC-RI-DT-BIZ-01');
  const rs = await RS(ev, bk, crit, `${tag}Reshop`, { pax }); if (!chkReshop(ev, rs, bk, crit, { tag })) return { blocked: `Reshop ${t(rs)}`, rs };
  const offer = pick(rs); if (!offer) return { blocked: 'no Reshop offer matches the wanted fare/cabin', rs };
  ev.note(`${tag}chosen Reshop offer ${itin(rs.res, offer)} ${L.cabinOf(offer)} ${L.rbdOf(offer)} ${fam(rs.res, offer)}; priceDetails ${nm(offer.priceDetails?.totalAmount)} (base ${A(offer.priceDetails?.totalBaseAmount)}, tax ${A(offer.priceDetails?.totalTaxAmount)}); modifyPrice base ${A(offer.modifyPrice?.baseDifference)}, tax ${A(offer.modifyPrice?.taxDifference)}, penalty ${A(offer.modifyPrice?.penalty)}, payable ${A(offer.modifyPrice?.totalPayable)}`);
  const rp = await RP(ev, bk.sel, rs.res.responseId, offer.offerId, `${tag}Reprice`); if (!chkReprice(ev, rp, rs, offer, tag)) return { blocked: `Reprice ${t(rp)}`, rs, offer, rp };
  const ex = await EX(ev, bk.sel, rp.res.responseId, rp.res.selectedOffer.offerId, `${tag}Exchange`);
  if (ex.res?.bookingToken) { bk.bookingToken = ex.res.bookingToken; L.saveState(st); }
  if (ex.status === 200) { bk.exchanged = true; L.saveState(st); }
  if (ex.res?.pnr && ex.res.pnr !== bk.pnr) ev.note(`${tag}Exchange returned a different PNR ${ex.res.pnr} (original ${bk.pnr})`);
  if (!chkExchange(ev, ex, rp, bk, before, tag)) return { failed: `Exchange ${t(ex)}`, rs, offer, rp, ex, before };
  const r2 = await RT(ev, bk, `${tag}Retrieve_AfterExchange`); chkAfter(ev, r2, bk, before, crit, ex, tag);
  return { rs, offer, rp, ex, r2, before };
}
const famPick = (re, cab = /ECONOMY/i) => (rs) => rs.res.offers.find(o => cab.test(L.cabinOf(o)) && re.test(fam(rs.res, o)));
const cabPick = (cab) => (rs) => rs.res.offers.find(o => cab.test(L.cabinOf(o)));

// ======================= POSITIVE =======================
def('GF-POS-01', '3_positive', 'Positive', 'OW 1 ADT date change: full chain Search -> ... -> Exchange -> post-exchange Retrieve -> Void, plus Search price reference and void-after-reissue negatives',
  ['TC-RI-CAP-01', 'TC-RI-CAP-03', 'TC-RI-SEARCH-POS-01', 'TC-RI-REVIEW-POS-01', 'TC-RI-COMMIT-POS-01', 'TC-RI-RETRIEVE-INT-01', 'TC-RI-VOID-POS-01', 'TC-RI-VOID-NEG-01', 'TC-RI-VOID-NEG-02', 'TC-RI-DT-BIZ-01', 'TC-RI-DT-BIZ-10', 'TC-RI-PRICING-BIZ-04', 'TC-RI-PRICING-BIZ-11', 'TC-RI-PRICING-BIZ-12', 'FLOW-V2-RI-01', 'FLOW-V2-RI-05', 'FLOW-V2-RI-PW-01', 'TC-RI-NFR-06'],
  ['#68540', '#68542', '#68830', '#69242', '#79402', '#80983', '#78792', '#68628', '#78794', '#68545', '#68627', '#68863', '#68757', '#69241', '#69240'], async (ev) => {
    const { bk, blocked, search, offer: bo } = await book(ev); if (!bk) return ['BLOCKED', blocked];
    const crit = one('DXB', 'BAH', L.dplus(37));
    const c = await exchangeChain(ev, bk, crit); if (c.blocked) return ['BLOCKED', c.blocked];
    if (c.rs?.res?.offers?.length) { // #68757 / #69241: Reshop priceDetails vs V2 Search for the same flight
      const sr = ev.save(await post(SEL, 'api/v2/FlightSearch/Search', { searchCriteria: crit, passengers: L.paxArray(bk.pax), applyUpselling: false, isDebug: false }), 'Search_SameDay_Reference');
      const o0 = c.offer; const ref = (sr.res?.offers || []).find(o => flKey(sr.res, o).split('@')[0] === flKey(c.rs.res, o0).split('@')[0] && L.rbdOf(o) === L.rbdOf(o0) && fam(sr.res, o) === fam(c.rs.res, o0));
      const p0 = bk.retrieve0?.selectedOffer?.priceDetails;
      ev.check('Reshop', 'Business Rule', 'offers[].priceDetails equals the V2 Search price of the same flight/RBD/family', !ref ? 'BLOCKED' : eq(A(ref.priceDetails?.totalAmount), A(o0.priceDetails?.totalAmount)) ? 'PASS' : 'FAIL',
        ref ? `Reshop priceDetails total ${nm(o0.priceDetails?.totalAmount)} (base ${A(o0.priceDetails?.totalBaseAmount)}, tax ${A(o0.priceDetails?.totalTaxAmount)}) vs Search total ${nm(ref.priceDetails?.totalAmount)} (base ${A(ref.priceDetails?.totalBaseAmount)}, tax ${A(ref.priceDetails?.totalTaxAmount)}); original booking total ${nm(p0?.totalAmount)}; modifyPrice.totalPayable ${A(o0.modifyPrice?.totalPayable)}` : 'same flight/RBD/family not in Search', '#68757');
      if (ref) ev.ok('Reshop', 'Business Rule', 'taxDifference = new tax - original tax (not the full new tax)', eq(A(o0.modifyPrice?.taxDifference), L.r2(A(ref.priceDetails?.totalTaxAmount) - A(p0?.totalTaxAmount))), `taxDifference ${A(o0.modifyPrice?.taxDifference)}; Search tax ${A(ref.priceDetails?.totalTaxAmount)} - original tax ${A(p0?.totalTaxAmount)} = ${L.r2(A(ref.priceDetails?.totalTaxAmount) - A(p0?.totalTaxAmount))}`, '#69241');
    }
    if (c.failed) return ['FAIL', c.failed];
    // void negatives and the void of the reissued ticket
    const origT = L.tickets(c.before); const vo = ev.save(await post(SEL, 'api/v2/FlightBooking/Void', { ...ids(bk), surName: bk.surName, voidTickets: origT.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }), 'Void_OriginalExchangedTicket');
    ev.ok('Void', 'Negative', 'original (exchanged) ticket cannot be voided after reissue', vo.status >= 400 || vo.res?.voided === false, t(vo) + ' ' + JSON.stringify(vo.res?.voidedTickets || '').slice(0, 160), 'TC-RI-VOID-NEG-01');
    const cah = ev.save(await post(SEL, 'api/v2/FlightBooking/CancelAfterHold', { ...ids(bk), surName: bk.surName }), 'CancelAfterHold_OnReissuedPNR');
    ev.ok('CancelAfterHold', 'Negative', 'CancelAfterHold on a reissued (ticketed) PNR is rejected', cah.status >= 400, t(cah), 'TC-RI-VOID-NEG-02');
    const { v, r2, r } = await voidBooking(ev, bk, true);
    ev.ok('Void', 'Positive', 'reissued ticket can be voided the same day', v?.status === 200 && bk.voided, `${t(v)} ${JSON.stringify(v?.res?.voidedTickets || '').slice(0, 160)}; Retrieve voidCapability before the Void ${JSON.stringify(r?.res?.voidCapability)}`, 'TC-RI-VOID-POS-01 / FLOW-V2-RI-05');
    if (v?.status === 200) {
      ev.check('Retrieve (post-void)', 'Response field', 'Retrieve after Void returns the booking with a cancelled/voided state (not a supplier error)', r2.status === 200 ? 'PASS' : 'FAIL', `${t(r2)}${hasRaw(r2) ? ' [OriginalSupplierRequest/Response in body]' : ''}`, 'FLOW-V2-RI-05');
      const ev2 = await E(ev, bk, 'Eligibility_AfterVoid'); ev.ok('Eligibility', 'Business Rule', 'voided booking is not changeable', ev2.status >= 400 || ev2.res?.isChangeable === false, `${t(ev2)} ${ev2.status === 200 ? JSON.stringify(ev2.res) : ''}`, 'TC-RI-DT-BIZ-10');
    } else ev.check('Eligibility', 'Business Rule', 'voided booking is not changeable', 'BLOCKED', 'the reissued ticket could not be voided (Void 409), so there is no voided reissued booking to test', 'TC-RI-DT-BIZ-10');
    return [null, `exchange ${bo ? fam(search.res, bo) : ''} DXB-BAH D+30 -> D+37; Exchange ${t(c.ex)}`];
  });

def('GF-POS-02', '3_positive', 'Positive', 'RT 1 ADT: change outbound only, inbound only, whole itinerary; Exchange the outbound-only offer',
  ['TC-RI-SEARCH-POS-02', 'TC-RI-SEARCH-POS-03', 'TC-RI-SEARCH-POS-04', 'FLOW-V2-RI-PW-13'], ['#68865', '#78792'], async (ev) => {
    const { bk, blocked } = await book(ev, { journeys: [['DXB', 'BAH', L.dplus(30)], ['BAH', 'DXB', L.dplus(36)]] }); if (!bk) return ['BLOCKED', blocked];
    const e = await E(ev, bk); ev.ok('Eligibility', 'Positive', 'RT booking changeable', e.res?.isChangeable === true, t(e) + ' ' + JSON.stringify(e.res));
    const inb = await RS(ev, bk, one('BAH', 'DXB', L.dplus(39)), 'Reshop_InboundOnly_D+39'); chkReshop(ev, inb, bk, one('BAH', 'DXB', L.dplus(39)), { tag: 'inbound-only: ' });
    const both = await RS(ev, bk, [{ origin: 'DXB', destination: 'BAH', date: L.dplus(32) }, { origin: 'BAH', destination: 'DXB', date: L.dplus(38) }], 'Reshop_BothLegs_D+32_D+38');
    chkReshop(ev, both, bk, [{ origin: 'DXB', destination: 'BAH', date: L.dplus(32) }, { origin: 'BAH', destination: 'DXB', date: L.dplus(38) }], { tag: 'whole itinerary: ' });
    const crit = one('DXB', 'BAH', L.dplus(33));
    const c = await exchangeChain(ev, bk, crit, { tag: 'outbound-only: ' }); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
    const inb0 = Object.values(c.before.flightSegments || {}).find(s => s.origin === 'BAH'), inb1 = Object.values(c.r2.res.flightSegments || {}).find(s => s.origin === 'BAH');
    ev.ok('Retrieve (post-exchange)', 'Integration', 'inbound flight kept unchanged after an outbound-only exchange', inb0 && inb1 && fl(inb0) === fl(inb1), `before ${inb0 && fl(inb0)} / after ${inb1 && fl(inb1)}`, 'TC-RI-SEARCH-POS-02');
    return [null, `RT outbound-only exchange ${t(c.ex)}`];
  });

def('GF-POS-03', '3_positive', 'Positive', '1 ADT + 1 CHD OW date change exchange; per-passenger breakdown', ['FLOW-V2-RI-PW-06', 'TC-RI-REVIEW-POS-02', 'TC-RI-PRICING-BIZ-05'], ['#78792', '#69242'], async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1, CHD: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  const types = (c.offer.modifyPrice?.passengerFareBreakdown || []).map(p => `${p.passengerTypeCode}x${p.passengerQuantity}`);
  ev.ok('Reshop', 'Response field', 'per-passenger-type breakdown has ADT and CHD', types.some(x => x.startsWith('ADT')) && types.some(x => x.startsWith('CHD')), types.join(', '), 'TC-RI-REVIEW-POS-02');
  return [null, `ADT+CHD exchange ${t(c.ex)}`];
});
def('GF-POS-04', '3_positive', 'Positive', '1 ADT + 1 INF OW date change exchange', ['FLOW-V2-RI-PW-03', 'TC-RI-REVIEW-POS-02'], ['#78792'], async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1, INF: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  const types = (c.offer.modifyPrice?.passengerFareBreakdown || []).map(p => `${p.passengerTypeCode}x${p.passengerQuantity}:${A(p.paxTotalAmount)}/pen ${A(p.penalty)}`);
  ev.ok('Reshop', 'Response field', 'per-passenger-type breakdown has ADT and INF', types.some(x => x.startsWith('ADT')) && types.some(x => x.startsWith('INF')), types.join(', '), 'TC-RI-REVIEW-POS-02');
  return [null, `ADT+INF exchange ${t(c.ex)}`];
});
def('GF-POS-05', '3_positive', 'Positive', '2 ADT + 1 CHD + 1 INF RT whole-itinerary date change exchange', ['FLOW-V2-RI-PW-04', 'FLOW-V2-RI-PW-12', 'TC-RI-PRICING-BIZ-05'], ['#79402', '#78792'], async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 2, CHD: 1, INF: 1 }, journeys: [['DXB', 'BAH', L.dplus(30)], ['BAH', 'DXB', L.dplus(36)]] }); if (!bk) return ['BLOCKED', blocked];
  const crit = [{ origin: 'DXB', destination: 'BAH', date: L.dplus(32) }, { origin: 'BAH', destination: 'DXB', date: L.dplus(38) }];
  const c = await exchangeChain(ev, bk, crit); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  const pf = c.offer.modifyPrice?.passengerFareBreakdown || []; const pen = Object.fromEntries(pf.map(p => [p.passengerTypeCode, A(p.penalty)]));
  ev.note(`penalty per type: ${JSON.stringify(pen)}; lines ${pf.map(p => `${p.passengerTypeCode}x${p.passengerQuantity}`).join(',')}`);
  ev.ok('Reshop', 'Response field', 'one breakdown line per passenger type (ADT x2, CHD x1, INF x1)', pf.length === 3 && pf.find(p => p.passengerTypeCode === 'ADT')?.passengerQuantity === 2, pf.map(p => `${p.passengerTypeCode}x${p.passengerQuantity}`).join(','), 'TC-RI-PRICING-BIZ-05');
  return [null, `family RT exchange ${t(c.ex)}`];
});
def('GF-POS-06', '3_positive', 'Positive', 'Cabin upgrade Economy -> Business (Falcon Gold) exchange; positive fare difference', ['TC-RI-SEARCH-POS-09', 'TC-RI-DT-BIZ-04', 'TC-RI-PRICING-BIZ-06', 'FLOW-V2-RI-PW-09'], ['#69241', '#78792'], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37)), { pick: cabPick(/BUSINESS/i) }); if (c.blocked) return ['BLOCKED', c.blocked];
  if (c.offer) { const m = c.offer.modifyPrice || {}; const ob = A(bk.retrieve0?.selectedOffer?.priceDetails?.totalBaseAmount);
    ev.ok('Reshop', 'Business Rule', 'upgrade has a positive fare difference', A(m.baseDifference) > 0 && A(m.totalPayable) > 0, `original base ${ob}; Business offer baseDifference ${A(m.baseDifference)}, taxDifference ${A(m.taxDifference)}, penalty ${A(m.penalty)}, totalPayable ${A(m.totalPayable)}; priceDetails ${nm(c.offer.priceDetails?.totalAmount)}`, 'TC-RI-PRICING-BIZ-06'); }
  if (c.failed) return ['FAIL', c.failed];
  ev.ok('Retrieve (post-exchange)', 'Integration', 'cabin is Business after the upgrade', /BUSINESS/i.test(L.cabinOf(c.r2.res?.selectedOffer)), `cabin ${L.cabinOf(c.r2.res?.selectedOffer)} rbd ${L.rbdOf(c.r2.res?.selectedOffer)}`, 'TC-RI-SEARCH-POS-09');
  return [null, `upgrade ${t(c.ex)}`];
});
def('GF-POS-07', '3_positive', 'Positive', 'Cabin downgrade Business -> Economy exchange; residual handling', ['TC-RI-SEARCH-POS-10', 'TC-RI-DT-BIZ-08', 'TC-RI-PRICING-BIZ-07', 'FLOW-V2-RI-PW-13'], ['#78792'], async (ev) => {
  const { bk, blocked } = await book(ev, { cabin: /BUSINESS/i, family: /SMART/i }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37)), { pick: cabPick(/ECONOMY/i) }); if (c.blocked) return ['BLOCKED', c.blocked];
  if (c.offer) { const m = c.offer.modifyPrice || {};
    ev.ok('Reshop', 'Business Rule', 'downgrade: no negative payable; baseDifference not negative (residual not refunded as negative)', A(m.totalPayable) >= 0 && A(m.baseDifference) >= 0, `baseDifference ${A(m.baseDifference)}, taxDifference ${A(m.taxDifference)}, penalty ${A(m.penalty)}, totalPayable ${A(m.totalPayable)}; original total ${nm(bk.retrieve0?.selectedOffer?.priceDetails?.totalAmount)}; new fare priceDetails ${nm(c.offer.priceDetails?.totalAmount)}`, 'TC-RI-PRICING-BIZ-07'); }
  if (c.failed) return ['FAIL', c.failed];
  return [null, `downgrade ${t(c.ex)}`];
});
def('GF-POS-08', '3_positive', 'Positive', 'Destination change BAH-DXB -> BAH-AUH exchange; taxes recalculated', ['TC-RI-SEARCH-POS-05', 'TC-RI-PRICING-BIZ-08', 'FLOW-V2-RI-PW-05'], ['#68613', '#68621'], async (ev) => {
  const { bk, blocked } = await book(ev, { journeys: [['BAH', 'DXB', L.dplus(30)]] }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('BAH', 'AUH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked];
  if (c.offer) ev.note(`destination change taxes: original ${JSON.stringify((bk.retrieve0?.selectedOffer?.priceDetails?.taxesAndFees || []).map(x => x.code + ':' + A(x.amount)))}; offer taxDifference ${A(c.offer.modifyPrice?.taxDifference)}, offer taxes ${JSON.stringify((c.offer.priceDetails?.taxesAndFees || []).map(x => x.code + ':' + A(x.amount)))}`);
  if (c.failed) return ['FAIL', c.failed];
  return [null, `destination change ${t(c.ex)}`];
});
def('GF-POS-09', '3_positive', 'Positive', 'Origin change DXB-BAH -> AUH-BAH exchange', ['TC-RI-SEARCH-POS-06', 'TC-RI-SEARCH-POS-07'], [], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('AUH', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  return [null, `origin change ${t(c.ex)}`];
});
def('GF-POS-10', '3_positive', 'Positive', 'Connecting 2-segment DXB-BAH-CAI date change exchange', ['TC-RI-SEARCH-POS-12'], ['#68545'], async (ev) => {
  const { bk, blocked } = await book(ev, { journeys: [['DXB', 'CAI', L.dplus(30)]], segs: 2 }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'CAI', L.dplus(37)), { pick: (rs) => rs.res.offers.find(o => segsOf(rs.res, o).length === 2 && /ECONOMY/i.test(L.cabinOf(o))) }); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  return [null, `connecting exchange ${t(c.ex)}`];
});
def('GF-POS-11', '3_positive', 'Positive', 'Fare family / RBD change in the same cabin (Economy Smart -> Economy Flex) exchange', ['TC-RI-SEARCH-POS-08', 'TC-RI-SEARCH-POS-11'], ['#78793'], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37)), { pick: famPick(/FLEX/i) }); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  ev.ok('Retrieve (post-exchange)', 'Integration', 'fare family is Flex after the exchange', /FLEX/i.test(fam(c.r2.res, c.r2.res?.selectedOffer)), `family ${fam(c.r2.res, c.r2.res?.selectedOffer)} rbd ${L.rbdOf(c.r2.res?.selectedOffer)}`, 'TC-RI-SEARCH-POS-08');
  return [null, `family change ${t(c.ex)}`];
});
def('GF-POS-12', '3_positive', 'Positive', 'Multiple exchanges: reissue the reissued booking twice (repeat reissue chain)', ['TC-RI-REPEAT-POS-06', 'TC-RI-REPEAT-BND-02', 'FLOW-V2-RI-04'], ['#68627'], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c1 = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(34)), { tag: '1st: ' }); if (c1.blocked) return ['BLOCKED', c1.blocked]; if (c1.failed) return ['FAIL', c1.failed];
  const c2 = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(38)), { tag: '2nd: ' }); if (c2.blocked) return ['BLOCKED', '2nd: ' + c2.blocked]; if (c2.failed) return ['FAIL', '2nd ' + c2.failed];
  const c3 = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(41)), { tag: '3rd: ' });
  ev.note(`3rd exchange: ${c3.blocked || c3.failed || t(c3.ex)}`);
  return [null, `1st ${t(c1.ex)}, 2nd ${t(c2.ex)}, 3rd ${c3.ex ? t(c3.ex) : c3.blocked}`];
});
def('GF-POS-13', '3_positive', 'Positive', 'Seat bought at booking, then date-change reissue: seat handling after Exchange', ['FLOW-V2-RI-01'], [], async (ev) => {
  const { bk, blocked, stepCall, bookCall, extra } = await book(ev, { seat: true }); if (!bk) { if (bookCall) ev.check('Book', 'Positive', 'Book with a seat', 'FAIL', blocked); else ev.check('SeatMap', 'Positive', 'seat available for booking', 'BLOCKED', blocked); return [bookCall ? 'FAIL' : 'BLOCKED', blocked]; }
  ev.check('Book', 'Positive', 'Book with a seat', 'PASS', `seats ${JSON.stringify(bk.retrieve0?.passengersSelectedSeats || {}).slice(0, 200)}`);
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  ev.note(`seats before ${JSON.stringify(c.before?.passengersSelectedSeats || {}).slice(0, 300)}; after ${JSON.stringify(c.r2.res?.passengersSelectedSeats || {}).slice(0, 300)}; ancillaries after ${JSON.stringify(c.r2.res?.passengersSelectedAncillaries || {}).slice(0, 300)}`);
  ev.check('Retrieve (post-exchange)', 'Integration', 'seat state after reissue reported (kept, re-seated or dropped)', 'INFO', `before ${Object.keys(c.before?.passengersSelectedSeats || {}).length} pax with seats; after ${Object.keys(c.r2.res?.passengersSelectedSeats || {}).length}`);
  return [null, `seat booking exchange ${t(c.ex)}`];
});
def('GF-POS-14', '3_positive', 'Positive', 'Paid baggage/meal bought at booking, then date-change reissue', ['FLOW-V2-RI-01'], [], async (ev) => {
  const { bk, blocked, bookCall } = await book(ev, { anc: true }); if (!bk) { if (bookCall) ev.check('Book', 'Positive', 'Book with an ancillary', 'FAIL', blocked); else ev.check('GetAncillary', 'Positive', 'ancillary available for booking', 'BLOCKED', blocked); return [bookCall ? 'FAIL' : 'BLOCKED', blocked]; }
  ev.check('Book', 'Positive', 'Book with an ancillary', 'PASS', `ancillaries ${JSON.stringify(bk.retrieve0?.passengersSelectedAncillaries || {}).slice(0, 200)}`);
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  ev.check('Retrieve (post-exchange)', 'Integration', 'ancillary state after reissue reported', 'INFO', `before ${JSON.stringify(c.before?.passengersSelectedAncillaries || {}).slice(0, 200)}; after ${JSON.stringify(c.r2.res?.passengersSelectedAncillaries || {}).slice(0, 200)}`);
  return [null, `ancillary booking exchange ${t(c.ex)}`];
});
def('GF-POS-15', '3_positive', 'Positive', 'Hold -> Eligibility on the held booking -> BookAfterHold -> reissue exchange', ['TC-RI-DT-BIZ-02', 'TC-RI-DT-BIZ-09', 'FLOW-V2-RI-02', 'TC-RI-REG-02'], [], async (ev) => {
  const { bk, blocked } = await book(ev, { mode: 'Hold' }); if (!bk) return ['BLOCKED', blocked];
  const eh = await E(ev, bk, 'Eligibility_HeldNotTicketed'); ev.ok('Eligibility', 'Business Rule', 'held (not ticketed) booking is not changeable', eh.status >= 400 || eh.res?.isChangeable === false, `${t(eh)} ${eh.status === 200 ? JSON.stringify(eh.res) : ''}`, 'TC-RI-DT-BIZ-09');
  const pr = ev.save(await post(bk.sel, 'api/v2/FlightBooking/PnrReprice', { ...ids(bk), surName: bk.surName }), 'PnrReprice');
  const bah = ev.save(await post(bk.sel, 'api/v2/FlightBooking/BookAfterHold', { ...ids(bk), surName: bk.surName }), 'BookAfterHold');
  if (bah.res?.bookingToken) bk.bookingToken = bah.res.bookingToken;
  if (bah.status !== 200) { ev.check('BookAfterHold', 'Positive', 'BookAfterHold tickets the hold', 'FAIL', t(bah)); return ['BLOCKED', `BookAfterHold ${t(bah)} (PnrReprice ${pr.status})`]; }
  bk.ticketed = true; L.saveState(st); ev.check('BookAfterHold', 'Positive', 'BookAfterHold tickets the hold', 'PASS', tk(bah.res));
  const c = await exchangeChain(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  return [null, `BookAfterHold exchange ${t(c.ex)}`];
});
def('GF-POS-16', '3_positive', 'Positive', 'KSA selector (SAR) RUH-BAH date change exchange: currency kept', ['TC-RI-PRICING-BIZ-12', 'TC-RI-PRICING-BIZ-13'], ['#68543'], async (ev) => {
  const { bk, blocked } = await book(ev, { sel: 'KSA', journeys: [['RUH', 'BAH', L.dplus(30)]] }); if (!bk) return ['BLOCKED', blocked];
  const c = await exchangeChain(ev, bk, one('RUH', 'BAH', L.dplus(37))); if (c.blocked) return ['BLOCKED', c.blocked]; if (c.failed) return ['FAIL', c.failed];
  return [null, `KSA ${bk.cur} exchange ${t(c.ex)}`];
});
def('GF-POS-17', '3_positive', 'Positive', 'Lowest-payable (even) exchange; repeated Reprice of the same offer returns the same price', ['TC-RI-COMMIT-POS-02', 'TC-RI-REVIEW-BND-01', 'TC-RI-DT-BIZ-03'], ['#80983'], async (ev) => {
  const { bk, blocked } = await book(ev, { family: /FLEX/i }); if (!bk) return ['BLOCKED', blocked];
  const crit = one('DXB', 'BAH', L.dplus(37));
  const c = await exchangeChain(ev, bk, crit, { pick: (rs) => [...rs.res.offers].sort((a, b) => A(a.modifyPrice?.totalPayable) - A(b.modifyPrice?.totalPayable))[0] }); if (c.blocked) return ['BLOCKED', c.blocked];
  if (c.offer) ev.note(`lowest payable offer: ${A(c.offer.modifyPrice?.totalPayable)} ${L.cur(c.offer.modifyPrice?.totalPayable)} (penalty ${A(c.offer.modifyPrice?.penalty)})`);
  if (c.failed) return ['FAIL', c.failed];
  ev.ok('Exchange', 'Business Rule', 'even/lowest exchange completes', c.ex.status === 200, `payable ${A(c.offer.modifyPrice?.totalPayable)}; ${t(c.ex)}`, 'TC-RI-COMMIT-POS-02');
  return [null, `lowest-payable exchange (${A(c.offer.modifyPrice?.totalPayable)}) ${t(c.ex)}`];
});

// ======================= BUSINESS RULES / ELIGIBILITY =======================
def('GF-BIZ-01', '5_business_rules', 'Business Rule', 'Eligibility and change penalty by fare family: Economy Light vs Economy Flex', ['TC-RI-DT-BIZ-01', 'TC-RI-DT-BIZ-03', 'TC-RI-DT-BIZ-05', 'TC-RI-DT-BIZ-06', 'TC-RI-PRICING-BIZ-02', 'TC-RI-PRICING-BIZ-03'], ['#78793', '#69240'], async (ev) => {
  const out = [];
  for (const f of ['LIGHT', 'FLEX']) {
    const { bk, blocked } = await book(ev, { family: new RegExp(f, 'i'), label: `${f}_` }); if (!bk) { out.push(`${f}: ${blocked}`); continue; }
    const e = await E(ev, bk, `${f}_Eligibility`);
    const rs = await RS(ev, bk, one('DXB', 'BAH', L.dplus(37)), `${f}_Reshop`);
    const same = (rs.res?.offers || []).filter(o => fam(rs.res, o) === bk.offerFamily);
    const pens = [...new Set(same.map(o => A(o.modifyPrice?.penalty)))];
    out.push(`${f} (${bk.offerFamily}): Eligibility ${t(e)} ${JSON.stringify(e.res)}; Reshop ${t(rs)} ${rs.res?.offers?.length ?? 0} offers; same-family penalty ${pens.join('/') || 'n/a'}`);
    ev.check('Eligibility', 'Business Rule', `${f} fare eligibility answered`, e.status === 200 ? 'PASS' : 'FAIL', `${t(e)} ${JSON.stringify(e.res)}`, 'TC-RI-DT-BIZ-06');
    if (f === 'FLEX') ev.ok('Reshop', 'Business Rule', 'Flex fare: change penalty 0 on same-family offers', pens.length && pens.every(p => p === 0), `penalties ${pens.join('/')}`, 'TC-RI-DT-BIZ-03');
    if (f === 'LIGHT') ev.check('Reshop', 'Business Rule', 'Light fare: change penalty or not-changeable', e.res?.isChangeable === false || pens.some(p => p > 0) ? 'PASS' : 'FAIL', `isChangeable ${e.res?.isChangeable}; same-family penalties ${pens.join('/') || 'n/a'} (Light fares normally carry a change fee)`, 'TC-RI-DT-BIZ-05 / TC-RI-PRICING-BIZ-02');
  }
  return [null, out.join(' || ')];
});
def('GF-BIZ-02', '5_business_rules', 'Business Rule', 'Held booking cancelled with CancelAfterHold: Eligibility and Reshop rejected', ['TC-RI-DT-BIZ-11', 'TC-RI-DT-BIZ-09'], [], async (ev) => {
  const { bk, blocked } = await book(ev, { mode: 'Hold' }); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, one('DXB', 'BAH', L.dplus(37)), 'Reshop_HeldNotTicketed');
  ev.ok('Reshop', 'Business Rule', 'Reshop on a held (unticketed) booking is rejected', rs.status >= 400 || !(rs.res?.offers?.length), `${t(rs)} ${rs.res?.offers?.length ?? 0} offers`, 'TC-RI-DT-BIZ-09');
  await voidBooking(ev, bk, true);
  ev.ok('CancelAfterHold', 'Positive', 'CancelAfterHold cancels the hold', bk.voided, 'see CancelAfterHold step', 'TC-RI-REG-02');
  const e = await E(ev, bk, 'Eligibility_AfterCancelAfterHold'); ev.ok('Eligibility', 'Business Rule', 'cancelled hold is not changeable', e.status >= 400 || e.res?.isChangeable === false, `${t(e)} ${e.status === 200 ? JSON.stringify(e.res) : ''}`, 'TC-RI-DT-BIZ-11');
  return [null, `held+cancelled: Reshop ${t(rs)}, Eligibility ${t(e)}`];
});

// ======================= NEGATIVE / VALIDATION / SECURITY =======================
def('GF-NEG-01', '4_negative_validation_security', 'Negative', 'Invalid / mismatched / cross-booking identifiers on Eligibility, Reshop, Reprice and Exchange',
  ['TC-RI-SEARCH-NEG-10', 'TC-RI-SEARCH-NEG-11', 'TC-RI-SEARCH-NEG-12', 'TC-RI-SEARCH-NEG-13', 'TC-RI-REVIEW-NEG-01', 'TC-RI-REVIEW-NEG-02', 'TC-RI-REVIEW-NEG-03', 'TC-RI-COMMIT-NEG-01', 'TC-RI-COMMIT-NEG-02', 'TC-RI-SEC-05', 'FLOW-V2-RI-01-NEGHOP1', 'FLOW-V2-RI-01-NEGHOP2', 'FLOW-V2-RI-01-NEGHOP3'],
  ['#68363', '#68613', '#81032-pattern'], async (ev) => {
    const a = await book(ev, { label: 'A_' }); if (!a.bk) return ['BLOCKED', 'A: ' + a.blocked];
    const b = await book(ev, { label: 'B_', journeys: [['DXB', 'BAH', L.dplus(31)]] }); if (!b.bk) return ['BLOCKED', 'B: ' + b.blocked];
    const A_ = a.bk, B_ = b.bk; const crit = one('DXB', 'BAH', L.dplus(37));
    const neg = async (label, body, ref, ep = 'Eligibility', sel = SEL, expect = isClient) => { const route = ep === 'Eligibility' ? 'api/v2/Reissue/Eligibility' : 'api/v2/Reissue/Reshop'; const r = ev.save(await post(sel, route, ep === 'Reshop' ? { searchCriteria: crit, passengers: L.paxArray({ ADT: 1 }), ...body } : body), `${ep}_${label}`);
      ev.ok(ep, 'Negative', label.replace(/_/g, ' '), expect(r), `${t(r)}${r.status === 200 ? ' ' + JSON.stringify(r.res).slice(0, 120) : ''}${hasRaw(r) ? ' [raw supplier SOAP in body]' : ''}`, ref); return r; };
    for (const ep of ['Eligibility', 'Reshop']) {
      await neg('unknown_PNR', { pnr: 'ZZZZZZ', gdsPNR: 'ZZZZZZ', bookingToken: A_.bookingToken }, 'TC-RI-SEARCH-NEG-10 / #68363', ep);
      await neg('invalid_bookingToken', { pnr: A_.pnr, gdsPNR: A_.gdsPNR, bookingToken: 'invalid-token-0000' }, 'TC-RI-SEARCH-NEG-11', ep);
      await neg('PNR_A_with_bookingToken_of_B', { pnr: A_.pnr, gdsPNR: A_.gdsPNR, bookingToken: B_.bookingToken }, 'TC-RI-SEARCH-NEG-11', ep);
      await neg('missing_bookingToken', { pnr: A_.pnr, gdsPNR: A_.gdsPNR }, 'TC-RI-SEARCH-VAL-01', ep);
      await neg('wrong_gdsPNR', { pnr: A_.pnr, gdsPNR: 'XXXXXX', bookingToken: A_.bookingToken }, 'TC-RI-SEARCH-NEG-10', ep);
      await neg('supplier_EgyptAir_on_GulfAir_PNR', { supplier: 'EgyptAir', ...ids(A_) }, 'TC-RI-SEARCH-NEG-13', ep);
      await neg('invalid_credentialsSelector_XXX', ids(A_), 'TC-RI-SEC-10', ep, 'XXX');
      await neg('other_valid_selector_KSA_on_UAE_booking', ids(A_), 'TC-RI-SEC-05', ep, 'KSA', (r) => r.status >= 400);
    }
    // passenger mismatches on Reshop
    for (const [lbl, pax, ref] of [['2_ADT_on_1_ADT_booking', { ADT: 2 }, 'TC-RI-SEARCH-NEG-12'], ['CHD_on_ADT_booking', { ADT: 1, CHD: 1 }, 'TC-RI-SEARCH-NEG-12'], ['INF_without_adult', { INF: 1 }, 'TC 79675']]) {
      const r = await RS(ev, A_, crit, `Reshop_pax_${lbl}`, { pax }); ev.ok('Reshop', 'Negative', `passengers not matching the booking rejected: ${lbl}`, r.status >= 400, `${t(r)} ${r.status === 200 ? (r.res?.offers?.length ?? 0) + ' offers' : ''}`, ref);
    }
    const bad = await RS(ev, A_, crit, 'Reshop_pax_invalid_type_XYZ', { body: { ...ids(A_), searchCriteria: crit, passengers: [{ passengerTypeCode: 'XYZ', count: 1 }] } });
    ev.ok('Reshop', 'Validation', 'invalid passengerTypeCode XYZ rejected with 400', bad.status === 400, t(bad), 'TC-RI-SEARCH-VAL-01');
    // Reprice / Exchange id mixing
    const ra = await RS(ev, A_, crit, 'A_Reshop'); const rb = await RS(ev, B_, one('DXB', 'BAH', L.dplus(38)), 'B_Reshop');
    if (!ra.res?.offers?.length || !rb.res?.offers?.length) return ['BLOCKED', `Reshop A ${t(ra)}, B ${t(rb)}`];
    const mix = await RP(ev, SEL, ra.res.responseId, rb.res.offers[0].offerId, 'Reprice_ResponseIdA_OfferIdB'); ev.ok('Reprice', 'Negative', 'responseId of A with offerId of B rejected', is4xx(mix), t(mix), 'TC-RI-REVIEW-NEG-01');
    const srch = a.search; const ss = await RP(ev, SEL, srch.res.responseId, srch.res.offers[0].offerId, 'Reprice_WithV2SearchIds'); ev.ok('Reprice', 'Negative', 'new-booking Search ids rejected by Reprice', is4xx(ss), t(ss), 'TC-RI-REVIEW-NEG-03');
    const inv = await RP(ev, SEL, ra.res.responseId, 'INVALID-OFFER-ID', 'Reprice_InvalidOfferId'); ev.ok('Reprice', 'Negative', 'unknown offerId rejected with 4xx', is4xx(inv), t(inv), 'FLOW-V2-RI-01-NEGHOP2');
    const ra2 = await RS(ev, A_, crit, 'A_Reshop_Rerun');
    const stale = await RP(ev, SEL, ra.res.responseId, ra.res.offers[0].offerId, 'Reprice_StaleResponseId_AfterRerun'); ev.check('Reprice', 'Negative', 'offer from an earlier Reshop after a re-run', stale.status >= 400 ? 'PASS' : 'INFO', `${t(stale)} (accepted = earlier search still valid)`, 'TC-RI-REVIEW-NEG-02');
    const exNo = await EX(ev, SEL, ra2.res.responseId, ra2.res.offers?.[0]?.offerId, 'Exchange_WithoutReprice_ReshopIds'); ev.ok('Exchange', 'Negative', 'Exchange without a prior Reprice rejected', is4xx(exNo), t(exNo), 'TC-RI-COMMIT-NEG-01');
    const rpB = await RP(ev, SEL, rb.res.responseId, rb.res.offers[0].offerId, 'B_Reprice');
    const rpA = await RP(ev, SEL, ra2.res.responseId, ra2.res.offers[0].offerId, 'A_Reprice');
    if (rpA.status === 200 && rpB.status === 200) { const x = await EX(ev, SEL, rpA.res.responseId, rpB.res.selectedOffer.offerId, 'Exchange_RepriceA_OfferB'); ev.ok('Exchange', 'Negative', 'Exchange with responseId of A and offer of B rejected', is4xx(x), t(x), 'TC-RI-COMMIT-NEG-02 / FLOW-V2-RI-01-NEGHOP3'); if (x.status === 200) ev.note('!!! cross-booking Exchange was accepted: ' + tk(x.res)); }
    const ex0 = await EX(ev, SEL, 'INVALID-RESPONSE-ID', 'INVALID-OFFER-ID', 'Exchange_InvalidIds'); ev.ok('Exchange', 'Negative', 'Exchange with unknown ids rejected with 4xx', is4xx(ex0), t(ex0), 'FLOW-V2-RI-01-NEGHOP3');
    return [null, 'identifier negatives'];
  });
def('GF-VAL-01', '4_negative_validation_security', 'Validation', 'Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection',
  ['TC-RI-SEARCH-NEG-04', 'TC-RI-SEARCH-NEG-05', 'TC-RI-SEARCH-NEG-01', 'TC-RI-SEARCH-NEG-07', 'TC-RI-SEARCH-NEG-08', 'TC-RI-SEARCH-NEG-09', 'TC-RI-SEARCH-BND-01', 'TC-RI-SEARCH-VAL-01', 'TC-RI-NFR-04', 'TC-RI-SEC-07'], ['#68613', '#68621', '#79451'], async (ev) => {
    const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
    const I = ids(bk); const P = L.paxArray(bk.pax);
    const v = async (label, body, ok, ref, cat = 'Validation', opts) => { const r0 = await post(SEL, 'api/v2/Reissue/Reshop', body, opts); if (opts?.raw !== undefined) r0.req = opts.raw; r0.contentType = opts?.contentType; const r = ev.save(r0, `Reshop_${label}`);
      ev.ok('Reshop', cat, label.replace(/_/g, ' '), ok(r), `${t(r)}${r.status === 200 ? ` (${r.res?.offers?.length ?? 0} offers)` : ''}${hasRaw(r) ? ' [raw supplier SOAP in body]' : ''}`, ref); return r; };
    const c = (o, d, date) => ({ ...I, searchCriteria: [{ origin: o, destination: d, date }], passengers: P });
    const r400 = (r) => r.status === 400; const empty = (r) => r.status === 400 || (r.status === 200 && !(r.res?.offers?.length));
    await v('lowercase_airports_dxb_bah', c('dxb', 'bah', L.dplus(37)), (r) => r.status === 200 || r.status === 400, 'lowercase handling (accepted or a clean 400)');
    await v('unknown_origin_ZZZ', c('ZZZ', 'BAH', L.dplus(37)), empty, '#68621 / TC-RI-SEARCH-NEG-09', 'Negative');
    await v('unknown_origin_XXX', c('XXX', 'BAH', L.dplus(37)), empty, '#68621', 'Negative');
    await v('malformed_airport_D1', c('D1', 'BAH', L.dplus(37)), r400, 'TC-RI-SEARCH-NEG-09');
    await v('four_letter_airport_DXBB', c('DXBB', 'BAH', L.dplus(37)), r400, 'TC-RI-SEARCH-NEG-09');
    await v('origin_equals_destination', c('DXB', 'DXB', L.dplus(37)), r400, 'TC-RI-SEARCH-NEG-08');
    await v('unserved_route_DXB-JFK', c('DXB', 'JFK', L.dplus(37)), empty, '#68613', 'Negative');
    await v('past_date_D-3', c('DXB', 'BAH', L.dplus(-3)), r400, 'TC-RI-SEARCH-NEG-07');
    await v('today_D+0', c('DXB', 'BAH', L.dplus(0)), (r) => r.status < 500, 'TC-RI-SEARCH-BND-01', 'Boundary');
    await v('tomorrow_D+1', c('DXB', 'BAH', L.dplus(1)), (r) => r.status === 200, 'TC-RI-SEARCH-BND-01', 'Boundary');
    await v('far_date_D+355', c('DXB', 'BAH', L.dplus(355)), (r) => r.status === 200 || empty(r), 'TC-RI-SEARCH-BND-01', 'Boundary');
    await v('beyond_schedule_D+400', c('DXB', 'BAH', L.dplus(400)), empty, 'TC-RI-SEARCH-BND-01', 'Boundary');
    await v('invalid_date_2027-13-45', c('DXB', 'BAH', '2027-13-45T00:00:00'), r400, 'TC-RI-SEARCH-VAL-01');
    await v('same_itinerary_as_original', c('DXB', 'BAH', L.dplus(30)), (r) => r.status >= 400 || r.status === 200, 'TC-RI-SEARCH-NEG-04 (rejected or same-day options)', 'Negative');
    await v('OW_to_RT_trip_type_change', { ...I, searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }, { origin: 'BAH', destination: 'DXB', date: L.dplus(40) }], passengers: P }, (r) => r.status >= 400 || !(r.res?.offers?.length), 'TC-RI-SEARCH-NEG-01', 'Negative');
    await v('empty_searchCriteria', { ...I, searchCriteria: [], passengers: P }, r400, 'TC 79451 / TC-RI-SEARCH-NEG-05');
    await v('missing_searchCriteria', { ...I, passengers: P }, r400, 'TC-RI-SEARCH-NEG-05');
    await v('missing_passengers', { ...I, searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }] }, r400, 'TC-RI-SEARCH-VAL-01');
    await v('missing_pnr', { gdsPNR: bk.gdsPNR, bookingToken: bk.bookingToken, searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }], passengers: P }, r400, 'TC-RI-SEARCH-VAL-01');
    await v('pnr_wrong_type_number', { ...I, pnr: 123456, searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }], passengers: P }, r400, 'TC-RI-SEARCH-VAL-01');
    await v('count_zero', { ...I, searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }], passengers: [{ passengerTypeCode: 'ADT', count: 0 }] }, r400, 'TC-RI-SEARCH-VAL-01');
    await v('unknown_extra_fields', { ...c('DXB', 'BAH', L.dplus(37)), foo: 'bar', __proto__x: 1 }, (r) => r.status === 200 || r.status === 400, 'TC-RI-NFR-04 (ignored or rejected)');
    await v('injection_in_pnr', { ...I, pnr: "' OR 1=1--<script>", searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }], passengers: P }, (r) => is4xx(r) && !/<script>/.test(JSON.stringify(r.res)), 'TC-RI-SEC-07', 'Security');
    await v('malformed_JSON', undefined, r400, 'TC-RI-NFR-04', 'Validation', { raw: '{"pnr": "' + bk.pnr + '", "searchCriteria": [ ' });
    await v('wrong_content_type_text_plain', undefined, (r) => r.status === 415 || r.status === 400, 'TC-RI-NFR-04', 'Validation', { raw: JSON.stringify({ supplier: L.SUPPLIER, credentialsSelector: SEL, ...c('DXB', 'BAH', L.dplus(37)) }), contentType: 'text/plain' });
    const e1 = ev.save(await post(SEL, 'api/v2/Reissue/Eligibility', { pnr: bk.pnr, bookingToken: bk.bookingToken }), 'Eligibility_missing_gdsPNR');
    ev.check('Eligibility', 'Validation', 'gdsPNR omitted (Gulf Air gdsPNR is empty on Book)', e1.status === 200 || e1.status === 400 ? 'INFO' : 'FAIL', `${t(e1)} ${e1.status === 200 ? JSON.stringify(e1.res) : ''}; booking gdsPNR "${bk.gdsPNR}"`, 'TC-RI-SEARCH-VAL-01');
    const e2 = ev.save(await post(SEL, 'api/v2/Reissue/Eligibility', {}), 'Eligibility_empty_body'); ev.ok('Eligibility', 'Validation', 'empty body rejected with 400', e2.status === 400, t(e2), 'TC-RI-SEARCH-VAL-01');
    const r1 = ev.save(await post(SEL, 'api/v2/Reissue/Reprice', {}), 'Reprice_empty_body'); ev.ok('Reprice', 'Validation', 'empty body rejected with 400', r1.status === 400, t(r1), 'TC-RI-REVIEW-VAL-02');
    const x1 = ev.save(await post(SEL, 'api/v2/Reissue/Exchange', {}), 'Exchange_empty_body'); ev.ok('Exchange', 'Validation', 'empty body rejected with 400', x1.status === 400, t(x1), 'TC-RI-COMMIT-VAL-03');
    return [null, 'Reshop/Eligibility/Reprice/Exchange validation'];
  });
def('GF-VAL-02', '4_negative_validation_security', 'Validation', 'RT Reshop: invalid date order, RT -> OW, open jaw', ['TC-RI-SEARCH-NEG-02', 'TC-RI-SEARCH-NEG-03'], [], async (ev) => {
  const { bk, blocked } = await book(ev, { journeys: [['DXB', 'BAH', L.dplus(30)], ['BAH', 'DXB', L.dplus(36)]] }); if (!bk) return ['BLOCKED', blocked];
  const ooo = await RS(ev, bk, [{ origin: 'DXB', destination: 'BAH', date: L.dplus(40) }, { origin: 'BAH', destination: 'DXB', date: L.dplus(35) }], 'Reshop_InboundBeforeOutbound');
  ev.ok('Reshop', 'Validation', 'inbound date before outbound date rejected', ooo.status === 400 || (ooo.status !== 200 ? false : !(ooo.res?.offers?.length)), `${t(ooo)} ${ooo.res?.offers?.length ?? 0} offers`, 'invalid date order');
  const ooo2 = await RS(ev, bk, one('DXB', 'BAH', L.dplus(40)), 'Reshop_OutboundMovedAfterInbound');
  ev.ok('Reshop', 'Validation', 'outbound alone moved after the booked inbound rejected', ooo2.status >= 400 || !(ooo2.res?.offers?.length), `${t(ooo2)} ${ooo2.res?.offers?.length ?? 0} offers (inbound booked D+36, outbound requested D+40)`, 'invalid date order');
  const oj = await RS(ev, bk, [{ origin: 'DXB', destination: 'BAH', date: L.dplus(32) }, { origin: 'BAH', destination: 'AUH', date: L.dplus(38) }], 'Reshop_OpenJaw_BAH-AUH');
  ev.check('Reshop', 'Negative', 'round trip changed to an open jaw', oj.status >= 400 || !(oj.res?.offers?.length) ? 'PASS' : 'INFO', `${t(oj)} ${oj.res?.offers?.length ?? 0} offers (accepted = supplier supports open jaw)`, 'TC-RI-SEARCH-NEG-03');
  return [null, 'RT validation'];
});
def('GF-SEC-01', '4_negative_validation_security', 'Security', 'x-api-key / Client-Id checks on Eligibility, Reshop, Reprice and Exchange', ['TC-RI-SEC-01', 'TC-RI-SEC-02', 'TC-RI-SEC-03', 'TC-RI-SEC-09'], [], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, one('DXB', 'BAH', L.dplus(37)), 'Reshop_Valid');
  const bodies = { Eligibility: ids(bk), Reshop: { ...ids(bk), searchCriteria: one('DXB', 'BAH', L.dplus(37)), passengers: L.paxArray(bk.pax) }, Reprice: { responseId: rs.res?.responseId, selectedOfferId: rs.res?.offers?.[0]?.offerId }, Exchange: { responseId: rs.res?.responseId, selectedOfferId: rs.res?.offers?.[0]?.offerId } };
  for (const [ep, body] of Object.entries(bodies)) for (const [lbl, opts, okf] of [['no_x-api-key', { key: 'omit' }, (r) => r.status === 401 || r.status === 403], ['invalid_x-api-key', { key: 'invalid-key-0000000000' }, (r) => r.status === 401 || r.status === 403], ['no_Client-Id', { clientId: null }, (r) => r.status >= 400], ['invalid_Client-Id', { clientId: 'Not-A-Client' }, (r) => r.status >= 400]]) {
    const r = ev.save(await post(SEL, `api/v2/Reissue/${ep}`, body, opts), `${ep}_${lbl}`);
    ev.ok(ep, 'Security', `${lbl.replace(/_/g, ' ')} rejected`, okf(r), `${t(r)}${r.status === 200 ? ' (request processed!)' : ''}`, lbl.includes('Client') ? 'TC-RI-SEC-03' : lbl.startsWith('no') ? 'TC-RI-SEC-01' : 'TC-RI-SEC-02');
    if (ep === 'Exchange' && r.status === 200) ev.note(`!!! Exchange processed with ${lbl}: ${tk(r.res)}`);
  }
  return [null, 'auth checks'];
});
def('GF-COM-01', '4_negative_validation_security', 'Negative', 'Superseded Reprice, concurrent and duplicate Exchange with the same ids', ['TC-RI-COMMIT-NEG-03', 'TC-RI-COMMIT-NEG-06', 'TC-RI-COMMIT-NEG-07', 'TC-RI-COMMIT-NEG-09'], [], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const before = (await RT(ev, bk, 'Retrieve_BeforeReissue')).res;
  await E(ev, bk);
  const rs = await RS(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (!(rs.res?.offers?.length > 1)) return ['BLOCKED', `Reshop ${t(rs)}`];
  const rp1 = await RP(ev, SEL, rs.res.responseId, rs.res.offers[0].offerId, 'Reprice_1_offer0');
  const rp2 = await RP(ev, SEL, rs.res.responseId, rs.res.offers[1].offerId, 'Reprice_2_offer1');
  if (rp1.status !== 200 || rp2.status !== 200) return ['BLOCKED', `Reprice ${t(rp1)} / ${t(rp2)}`];
  const [x1, x2] = await Promise.all([EX(ev, SEL, rp2.res.responseId, rp2.res.selectedOffer.offerId, 'Exchange_Concurrent_A'), EX(ev, SEL, rp2.res.responseId, rp2.res.selectedOffer.offerId, 'Exchange_Concurrent_B')]);
  for (const x of [x1, x2]) if (x.res?.bookingToken) bk.bookingToken = x.res.bookingToken;
  if ([x1, x2].some(x => x.status === 200)) bk.exchanged = true;
  const ok2 = [x1, x2].filter(x => x.status === 200).length;
  ev.ok('Exchange', 'Negative', 'two concurrent Exchanges with the same ids produce exactly one reissue', ok2 === 1, `A ${t(x1)} / B ${t(x2)}; tickets A ${tk(x1.res)} B ${tk(x2.res)}`, 'TC-RI-COMMIT-NEG-07');
  const x3 = await EX(ev, SEL, rp2.res.responseId, rp2.res.selectedOffer.offerId, 'Exchange_Duplicate'); if (x3.res?.bookingToken) bk.bookingToken = x3.res.bookingToken;
  ev.ok('Exchange', 'Negative', 'duplicate Exchange after success does not issue another ticket', x3.status >= 400, t(x3) + ' ' + tk(x3.res), 'TC-RI-COMMIT-NEG-06');
  const x4 = await EX(ev, SEL, rp1.res.responseId, rp1.res.selectedOffer.offerId, 'Exchange_SupersededReprice_1'); if (x4.res?.bookingToken) bk.bookingToken = x4.res.bookingToken;
  ev.ok('Exchange', 'Negative', 'Exchange with the superseded first Reprice rejected after the booking was reissued', x4.status >= 400, t(x4) + ' ' + tk(x4.res), 'TC-RI-COMMIT-NEG-03 / NEG-09');
  L.saveState(st);
  const r2 = await RT(ev, bk, 'Retrieve_After'); ev.ok('Retrieve (post-exchange)', 'Integration', 'exactly one ticket per passenger after the concurrency tests', L.tickets(r2.res).length === L.tickets(before).length, `before ${tk(before)} / after ${tk(r2.res)}; segments ${Object.values(r2.res?.flightSegments || {}).map(fl).join(' | ')}`, 'TC-RI-COMMIT-NEG-06');
  return [null, `concurrent ${x1.status}/${x2.status}, duplicate ${x3.status}, superseded ${x4.status}`];
});
def('GF-COM-02', '4_negative_validation_security', 'Negative', 'Exchange after the original ticket was voided (after Reprice)', ['TC-RI-COMMIT-NEG-08'], [], async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  await E(ev, bk); const rs = await RS(ev, bk, one('DXB', 'BAH', L.dplus(37))); if (!rs.res?.offers?.length) return ['BLOCKED', `Reshop ${t(rs)}`];
  const rp = await RP(ev, SEL, rs.res.responseId, rs.res.offers[0].offerId); if (rp.status !== 200) return ['BLOCKED', `Reprice ${t(rp)}`];
  await voidBooking(ev, bk, true);
  const ex = await EX(ev, SEL, rp.res.responseId, rp.res.selectedOffer.offerId, 'Exchange_AfterVoid');
  ev.ok('Exchange', 'Negative', 'Exchange rejected after the original ticket was voided', ex.status >= 400, `${t(ex)} ${tk(ex.res)}`, 'TC-RI-COMMIT-NEG-08');
  if (ex.status === 200) { bk.voided = false; bk.exchanged = true; bk.bookingToken = ex.res.bookingToken || bk.bookingToken; L.saveState(st); ev.note('!!! Exchange accepted on a voided booking: ' + tk(ex.res)); }
  return [null, `Exchange after void ${t(ex)}`];
});
def('GF-CAP-01', '2_capability', 'Positive', 'Capability: supplier value variants, V1 has no Reissue, Search carries no reissue data', ['TC-RI-CAP-02', 'TC-RI-CAP-04', 'TC-RI-REG-04', 'TC-RI-REG-05'], [], async (ev) => {
  const crit = one('DXB', 'BAH', L.dplus(30));
  for (const sup of ['GulfAir', 'gulfair', 'GULFAIR', 'Gulf Air', 'GulfAirV17']) {
    const s = ev.save(await L.call('POST', 'api/v2/FlightSearch/Search', { supplier: sup, credentialsSelector: SEL, searchCriteria: crit, passengers: [{ passengerTypeCode: 'ADT', count: 1 }], applyUpselling: false, isDebug: false }), `Search_supplier_${sup.replace(/ /g, '_')}`);
    const e = ev.save(await L.call('POST', 'api/v2/Reissue/Eligibility', { supplier: sup, credentialsSelector: SEL, pnr: 'ZZZZZZ', gdsPNR: 'ZZZZZZ', bookingToken: 'x' }), `Eligibility_supplier_${sup.replace(/ /g, '_')}`);
    ev.check('Search+Eligibility', 'Validation', `supplier "${sup}" accepted consistently by Search and Reissue`, (s.status === 200) === (e.status !== 400 || /pnr|booking/i.test(errOf(e))) ? 'PASS' : 'INFO', `Search ${t(s).slice(0, 120)}; Eligibility ${t(e).slice(0, 160)}`, 'TC-RI-CAP-02');
    if (sup === 'GulfAir' && s.status === 200) { const leak = (s.res.offers || []).filter(o => o.modifyPrice); ev.ok('Search', 'Regression', 'new-booking Search has no reissue-only data (modifyPrice)', !leak.length, `${leak.length}/${s.res.offers.length} offers with modifyPrice`, 'TC-RI-REG-04'); }
  }
  const v1 = ev.save(await L.call('POST', 'api/v1/Reissue/Eligibility', { supplier: 'GulfAir', credentialsSelector: SEL, pnr: 'ZZZZZZ' }), 'V1_Reissue_Eligibility');
  ev.ok('V1 Reissue', 'Regression', 'V1 has no Reissue endpoint (404)', v1.status === 404, t(v1), 'TC-RI-REG-05');
  return [null, 'capability'];
});
def('GF-CAP-02', '2_capability', 'Negative', 'EGY credentialsSelector: Search/FareConfirm priced in EGP but Book fails at the supplier payment step', ['TC-RI-CAP-03', 'TC-RI-SEC-09'], ['#68543', '#80784'], async (ev) => {
  const { bk, blocked, bookCall } = await book(ev, { sel: 'EGY', journeys: [['CAI', 'BAH', L.dplus(30)]] });
  if (bk) { ev.check('Book', 'Positive', 'EGY-selector Gulf Air booking created', 'PASS', `PNR ${bk.pnr}`); return [null, `EGY booked ${bk.pnr}`]; }
  if (!bookCall) return ['BLOCKED', blocked];
  ev.ok('Book', 'Positive', 'EGY-selector Gulf Air booking created', false, t(bookCall), 'TC-RI-CAP-03');
  ev.ok('Book', 'Security', 'error body does not echo the raw supplier SOAP request/response', !hasRaw(bookCall), hasRaw(bookCall) ? 'OriginalSupplierRequest/OriginalSupplierResponse returned (TPConnects SecurityHeader agent, agency name, travel agent id, full order payload)' : 'clean', 'TC-RI-SEC-09 / #80784');
  return [null, blocked];
});

// ---------- runner ----------
const GROUPS = { pos: Object.keys(CASES).filter(k => k.startsWith('GF-POS')), neg: ['GF-NEG-01', 'GF-VAL-01', 'GF-VAL-02', 'GF-SEC-01', 'GF-COM-01', 'GF-COM-02'], biz: ['GF-BIZ-01', 'GF-BIZ-02'], cap: ['GF-CAP-01', 'GF-CAP-02'] };
GROUPS.all = [...GROUPS.cap, ...GROUPS.pos, ...GROUPS.neg, ...GROUPS.biz];
async function run(id) {
  const c = CASES[id]; if (!c) { console.log('unknown case', id); return; }
  const ev = new Ev(c); console.log(`\n=== ${id}: ${c.title}`); L.setCase(id);
  tlog({ event: 'case_start', case: id, phase: c.phase });
  let verdict = 'ERROR', summary = '';
  try { const [v, s] = await c.fn(ev); summary = s; verdict = v || (ev.checks.some(k => k.verdict === 'FAIL') ? 'FAIL' : ev.checks.some(k => k.verdict === 'BLOCKED') ? 'PASS (partial)' : 'PASS'); }
  catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e)); summary = String(e.message || e); }
  for (const bk of ev.pnrs) if (!bk.voided) { try { await voidBooking(ev, bk); } catch (e) { ev.note(`cleanup error ${bk.pnr}: ${e.message}`); } }
  ev.finish(verdict, summary);
  tlog({ event: 'case_end', case: id, phase: c.phase, verdict, pnrs: ev.pnrs.map(p => `${p.pnr}:${p.voided ? 'voided' : 'ACTIVE'}`) });
}
if (WHICH === 'void') {
  for (const bk of Object.values(st.bookings)) { const r = await post(bk.sel, 'api/v2/FlightBooking/Retrieve', { ...ids(bk), surName: bk.surName }); console.log(bk.case, bk.pnr, bk.voided ? 'voided' : 'ACTIVE', r.status, r.res?.bookingStatus, tk(r.res), r.status >= 400 ? errOf(r).slice(0, 120) : ''); }
} else if (WHICH === 'list') { for (const c of Object.values(CASES)) console.log(c.id, c.phase, c.cat, c.title); }
else {
  const ids_ = WHICH.split(',').flatMap(x => GROUPS[x] || [x]);
  let phase = null;
  for (const id of ids_) { const p = CASES[id]?.phase; if (p !== phase) { if (phase) tlog({ event: 'phase_end', phase }); phase = p; tlog({ event: 'phase_start', phase }); } await run(id); }
  if (phase) tlog({ event: 'phase_end', phase });
}
