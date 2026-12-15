// AmadeusNDC Split + Reissue business/pricing runner on the ne7 Container App (2026-12-15); adapted from ms/split_ne5.mjs (EgyptAir).
// Split in the V2 API = a Reissue Reshop/Reprice/Exchange for a subset of the booking's passengers (passengers[].paxIds),
// advertised by Retrieve.isSplitPnrSupported and Eligibility.isSplitSupported.
// Each case = its own evidence folder <ROOT>/<caseId>/ (NN_<Step>_req_res.json, _chain.md, _result.json) and, when it needs a booking,
// its own fresh PNR (Search -> FareConfirm -> AddPassengerDetails -> Book|Hold -> Retrieve), voided / hold-cancelled at the end of the case.
// Raw staging payloads; only credentials are redacted (lib.mask).
// usage: . env.sh; NDC_BASE=<ne7 container> NDC_SUPPLIER=AmadeusNDC NDC_SELECTOR=EGY AM_WORKER=<n> [AM_CARRIER=SM AM_O=CAI AM_D=JED] node split_am.mjs <list|caseId,...|all> [evidenceRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2] || 'list';
const ROOT = path.resolve(process.argv[3] || '../../../retests/amadeusndc_split_ne7_2026-12-15');
const W = process.env.AM_WORKER || '0';
fs.mkdirSync(ROOT, { recursive: true });
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', `am_split_ne7_state_w${W}.json`);
process.env.NDC_LOG ||= path.join(ROOT, `_calls_w${W}.jsonl`);
const L = await import('../lib.mjs');
const st = L.loadState(); st.bookings ||= {};
const SEL = L.SELECTOR;
const J = (o, n = 300) => { const s = typeof o === 'string' ? o : JSON.stringify(o); return (s ?? '').slice(0, n); };
const ORIGIN = process.env.AM_O || 'CAI', DEST = process.env.AM_D || 'JED', CARRIER = process.env.AM_CARRIER || 'SM';

// ---------- helpers ----------
const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);
const tkMap = (res) => Object.fromEntries(Object.entries(res?.tickets || {}).map(([k, t]) => [k, `${t.ticketNumber}(${t.ticketStatus})`]));
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const errOf = (r) => { const b = r?.res || {}; if (typeof b !== 'object') return String(b).slice(0, 200); return [b.errorCode ?? b.ErrorCode, b.errorMessage ?? b.ErrorMessage, ...(b.context || b.Context || []).map(c => `${c.name ?? c.Name}: ${c.value ?? c.Value}`), ...(b.errors ? [JSON.stringify(b.errors)] : []), b.title].filter(Boolean).join(' | ').slice(0, 400); };
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const rawXml = (r) => { const s = JSON.stringify(r?.res ?? "").slice(0, 400000); return /<\?xml|soap:Envelope|<[A-Za-z]+:Envelope/i.test(s) || /"originalSupplierRe(quest|sponse)":"[^"]/i.test(s) || /"originalSupplierRe(quest|sponse)":\{/i.test(s); };
const rejected = (r) => r.status >= 400 && r.status < 500;
const paxOf = (res) => Object.entries(res?.passengersList || res?.passengers || {}).map(([id, p]) => ({ id, type: p.passengerTypeCode, parent: p.parentPaxRefId ?? null, name: `${p.name?.first ?? ''} ${p.name?.last ?? ''}`.trim() }));
const breakdown = (o) => (o?.passengerFareBreakdown || []).map(p => `${p.passengerTypeCode}x${p.passengerQuantity ?? p.quantity ?? '?'}${p.passengerRefIds ? '[' + p.passengerRefIds.join(',') + ']' : ''}`).join(',');
const DOFF = +(process.env.AM_DOFF || 0); // per-worker date shift so parallel workers do not exhaust one flight (D(0) stays today)
const D = (n) => L.dplus(n <= 0 ? n : n + DOFF); // today and past dates are never shifted
const one = (o, d, dt) => [{ origin: o, destination: d, date: dt }];
const P = (type, count, paxIds) => ({ passengerTypeCode: type, count, ...(paxIds ? { paxIds } : {}) });

// ---------- evidence ----------
class Ev {
  constructor(c) { this.c = c; this.id = c.id; this.dir = path.join(ROOT, this.id); fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; this.pnrs = []; this.checks = []; this.t0 = new Date().toISOString(); }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${(label || ep).replace(/[^\w.+-]+/g, '_')}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: rec.req?.supplier ?? L.SUPPLIER, credentialsSelector: rec.req?.credentialsSelector ?? SEL,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': rec.contentType || 'application/json', 'Client-Id': rec.reqHeaders?.['Client-Id'] ?? '<absent>', CorrelationId: rec.correlationId, 'x-api-key': rec.reqHeaders?.['x-api-key'] === '<absent>' ? '<absent>' : '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken, agency/agent ids).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, status: rec.status, cid: rec.correlationId, file, at: rec.at, ms: rec.ms, raw: rawXml(rec) });
    console.log(`  [${this.id}] ${file} HTTP ${rec.status} ${rec.ms}ms cid ${rec.correlationId}${rec.status >= 400 ? ' ' + errOf(rec).slice(0, 160) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log(`  [${this.id}] >`, s); }
  check(name, verdict, detail, cid = '') { this.checks.push({ name, verdict, detail: String(detail).slice(0, 700), cid }); console.log(`  [${this.id}] [${verdict}] ${name} :: ${String(detail).slice(0, 200)}`); return verdict === 'PASS'; }
  ok(name, cond, detail, cid) { return this.check(name, cond ? 'PASS' : 'FAIL', detail, cid); }
  finish(verdict, summary) {
    const c = this.c; const t1 = new Date().toISOString();
    const md = [`# ${this.id} - ${c.title}`, '', `- Run: ${this.t0} -> ${t1}, environment ${L.BASE}, supplier ${L.SUPPLIER}, selector ${SEL}`, `- Area: ${c.area}; type: ${c.type}`,
      `- **Verdict: ${verdict}**`, `- ${summary}`, `- PNRs: ${this.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided/cancelled' : 'STILL ACTIVE'})`).join(', ') || 'none'}`, '',
      '## Checks', '', '| # | Check | Verdict | Detail | Correlation ID |', '|---|---|---|---|---|',
      ...this.checks.map((k, i) => `| ${i + 1} | ${k.name} | ${k.verdict} | ${k.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} | ${k.cid || ''} |`), '',
      '## Chain', '', '| # | Step | Endpoint | HTTP | ms | Correlation ID | File |', '|---|---|---|---|---|---|---|',
      ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.ms} | ${r.cid} | ${r.file} |`), '', '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ id: this.id, title: c.title, area: c.area, type: c.type, env: L.BASE, start: this.t0, end: t1, verdict, summary,
      pnrs: this.pnrs.map(({ bookingToken, retrieve0, r0, ...p }) => p), checks: this.checks, rows: this.rows, obs: this.obs }, null, 1));
    console.log(`VERDICT ${this.id}: ${verdict} :: ${summary}`);
  }
}

// ---------- booking / cleanup ----------
async function book(ev, { pax = { ADT: 2 }, journeys = [[ORIGIN, DEST, D(30)]], label = '', mode = 'Book', sel = SEL, pick = null } = {}) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await L.search({ credentialsSelector: sel, searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), `${label}Search`);
  if (s.status !== 200 || !s.res?.offers?.length) return { blocked: `${label}Search ${t(s)}` };
  const ms = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === CARRIER) && (mode !== 'Hold' || o.canBeHeld !== false));
  const direct = ms.filter(o => segsOf(s.res, o).length === journeys.length);
  const offer = (pick && pick(direct.length ? direct : ms)) || direct[0] || ms[0] || s.res.offers[0];
  ev.note(`${label}offer ${nm(offer.priceDetails?.totalAmount)} canBeHeld ${offer.canBeHeld}: ${itin(s.res, offer)}`);
  const fc = ev.save(await L.fareConfirm({ credentialsSelector: sel, responseId: s.res.responseId, selectedOfferId: offer.offerId }), `${label}FareConfirm`); if (fc.status !== 200) return { blocked: `${label}FareConfirm ${t(fc)}` };
  const pp = L.buildPax(pax, pax.INF ? 'QA' : 'Automation'); // supplier: adult + infant with the same surname must stay <= 57 chars
  if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }
  // unique first names per booking: Amadeus treats the same names on the same flight as a duplicate booking (Book 409 "119: UNABLE TO RETRIEVE PNR" after the order was created)
  for (const p of Object.values(pp.passengersList)) { const sx = Array.from({ length: 3 }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join(''); p.name.first += sx; if (p.travelDocument?.name) p.travelDocument.name.first = p.name.first; }
  const ap = ev.save(await L.addPax({ credentialsSelector: sel, responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), `${label}AddPassengerDetails`); if (ap.status !== 200) return { blocked: `${label}AddPassengerDetails ${t(ap)}` };
  const body = { credentialsSelector: sel, responseId: ap.res.responseId, selectedOfferId: ap.res.offerId };
  const b = ev.save(mode === 'Hold' ? await L.hold(body) : await L.book({ ...body, selectedBundles: null }), `${label}${mode}`);
  if (b.status !== 200 || !b.res?.pnr) return { blocked: `${label}${mode} ${t(b)}`, call: b };
  const bk = { searchOffer: { total: offer.priceDetails?.totalAmount?.amount, family: offer.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId, rbd: L.rbdOf(offer) }, pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr ?? '', bookingToken: b.res.bookingToken, surName: pp.surName, pax, journeys, mode, sel, case: ev.id, createdAt: new Date().toISOString(), voided: false, exchanged: false };
  st.bookings[`${ev.id}#${bk.pnr}`] = bk; L.saveState(st); ev.pnrs.push(bk);
  const r = ev.save(await L.retrieve({ credentialsSelector: sel, ...L.idOf(bk), surName: bk.surName }), `${label}Retrieve`); bk.r0 = r;
  bk.paxList = paxOf(r.res);
  ev.note(`${label}PNR ${bk.pnr} gdsPNR ${bk.gdsPNR}; passengers ${J(bk.paxList.map(p => `${p.id}:${p.type}${p.parent ? '>' + p.parent : ''}`), 400)}; isSplitPnrSupported ${J(r.res?.isSplitPnrSupported)}; voidCapability ${r.res?.voidCapability}; tickets ${J(tkMap(r.res))}`);
  return { bk };
}
const ids = (bk, extra = {}) => ({ credentialsSelector: bk.sel, ...L.idOf(bk), ...extra });
const ofType = (bk, type) => bk.paxList.filter(p => p.type === type).map(p => p.id);
const RS = (ev, bk, crit, passengers, label = 'Reshop', extra = {}) => L.reshop({ ...ids(bk), searchCriteria: crit, passengers, ...extra }).then(r => ev.save(r, label));
const RP = (ev, rs, label = 'Reprice', extra = {}) => L.reprice({ credentialsSelector: SEL, responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId, ...extra }).then(r => ev.save(r, label));
const EX = async (ev, bk, rp, label = 'Exchange', extra = {}) => { const r = ev.save(await L.exchange({ credentialsSelector: SEL, responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer?.offerId, ...extra }), label); if (r.status === 200) { bk.exchanged = true; if (r.res?.bookingToken && (!r.res.pnr || r.res.pnr === bk.pnr)) bk.bookingToken = r.res.bookingToken; L.saveState(st); } return r; };
const EL = (ev, bk, label = 'Eligibility', extra = {}) => L.eligibility({ ...ids(bk), ...extra }).then(r => ev.save(r, label));
const RT = (ev, bk, label = 'Retrieve') => L.retrieve({ ...ids(bk), surName: bk.surName }).then(r => ev.save(r, label));
// register a PNR created by a split Exchange (child order) so it is cleaned up too
function child(ev, parent, ex) {
  const c = { paxList: paxOf(ex.res), pnr: ex.res.pnr, gdsPNR: ex.res.gdsPNR ?? '', bookingToken: ex.res.bookingToken, surName: parent.surName, pax: null, mode: parent.mode || 'Book', sel: parent.sel, case: ev.id, createdAt: new Date().toISOString(), voided: false, exchanged: true, splitFrom: parent.pnr };
  st.bookings[`${ev.id}#${c.pnr}`] = c; L.saveState(st); ev.pnrs.push(c); return c;
}
async function cleanup(ev) {
  for (const bk of ev.pnrs) {
    if (bk.voided) continue;
    const r = await L.retrieve({ ...ids(bk), surName: bk.surName });
    let call = null;
    if (bk.mode === 'Hold' && !L.tickets(r.res).length) call = await L.cancelAfterHold({ ...ids(bk), surName: bk.surName });
    else { const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided'); if (open.length) call = await L.voidTickets({ ...ids(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }); }
    const r2 = await L.retrieve({ ...ids(bk), surName: bk.surName });
    const left = L.tickets(r2.res).filter(x => x.ticketStatus !== 'Voided');
    bk.voided = call ? call.status === 200 && (bk.mode === 'Hold' ? true : left.length === 0) : /Cancel/i.test(r.res?.bookingStatus || '') || r.status === 409;
    bk.cleanup = { action: call?.route?.split('/').pop() ?? 'none', status: call?.status, cid: call?.correlationId, err: call && call.status >= 400 ? errOf(call).slice(0, 200) : '', after: r2.status === 200 ? `${r2.res?.bookingStatus} ${tk(r2.res)}` : `Retrieve ${r2.status}` };
    fs.writeFileSync(path.join(ev.dir, `Cleanup_${bk.pnr}_req_res.json`), JSON.stringify({ note: 'Cleanup, not part of the test chain', retrieveBefore: L.mask(r), call: call ? L.mask(call) : null, retrieveAfter: L.mask(r2) }, null, 2));
    ev.note(`cleanup ${bk.pnr}: ${bk.cleanup.action} ${call ? call.status : '-'} cid ${call?.correlationId ?? '-'} ${bk.cleanup.err}; after: ${bk.cleanup.after} => ${bk.voided ? 'VOIDED/CANCELLED' : 'STILL ACTIVE'}`);
    L.saveState(st);
  }
}

// ---------- cases ----------
const CASES = {};
const tc = (id, area, type, title, fn) => { CASES[id] = { id, area, type, title, fn }; };

// Exploration: one 2 ADT + 1 CHD + 1 INF booking; advertised split capability; subset Reshop / Reprice shapes (no Exchange).
tc('EXP-01', 'Exploration', 'Exploration', 'Split capability and request/response shapes on a 2 ADT + 1 CHD + 1 INF booking (no Exchange)', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 2, CHD: 1, INF: 1 } }); if (!bk) return ['BLOCKED', blocked];
  ev.note(`Retrieve keys: ${Object.keys(bk.r0.res || {}).join(',')}`);
  const el = await EL(ev, bk); ev.note(`Eligibility ${t(el)} body ${J(el.res, 400)}`);
  const crit = one(ORIGIN, DEST, D(37));
  const full = await RS(ev, bk, crit, L.paxArray(bk.pax), 'Reshop_AllPax');
  ev.note(`Reshop all pax ${t(full)}; ${full.res?.offers?.length ?? 0} offers; first breakdown ${breakdown(full.res?.offers?.[0])}; keys ${Object.keys(full.res || {}).join(',')}; offer keys ${Object.keys(full.res?.offers?.[0] || {}).join(',')}`);
  const a2 = ofType(bk, 'ADT')[1];
  const sub = await RS(ev, bk, crit, [P('ADT', 1, [a2])], 'Reshop_Split_ADT2');
  ev.note(`Reshop split ADT ${a2}: ${t(sub)}; ${sub.res?.offers?.length ?? 0} offers; first breakdown ${breakdown(sub.res?.offers?.[0])}`);
  if (sub.status === 200 && sub.res?.offers?.length) { const rp = await RP(ev, sub, 'Reprice_Split_ADT2'); ev.note(`Reprice split ${t(rp)}; keys ${Object.keys(rp.res || {}).join(',')}; selectedOffer breakdown ${breakdown(rp.res?.selectedOffer)}; modifyPrice ${J(rp.res?.selectedOffer?.modifyPrice ?? rp.res?.modifyPrice, 400)}`); }
  return [null, `Eligibility ${t(el)} isSplitSupported=${J(el.res?.isSplitSupported)}; Retrieve isSplitPnrSupported=${J(bk.r0.res?.isSplitPnrSupported)}; all-pax Reshop ${full.status}; split Reshop ${sub.status}`];
});
tc('EXP-02', 'Exploration', 'Exploration', 'Hold capability for a 2 ADT booking (CancelAfterHold cleanup path)', async (ev) => {
  const { bk, blocked, call } = await book(ev, { pax: { ADT: 2 }, mode: 'Hold' }); if (!bk) return ['BLOCKED', blocked];
  const el = await EL(ev, bk); ev.note(`Eligibility on held booking ${t(el)} ${J(el.res, 300)}`);
  return [null, `Hold ${bk.pnr}; Retrieve status ${bk.r0.res?.bookingStatus}; Eligibility ${t(el)}`];
});

// ---- Split endpoint (ne7): POST api/v2/FlightBooking/Split ----
const SPLIT = (b, splitPassengers, extra = {}, opts) => L.call('POST', 'api/v2/FlightBooking/Split', { supplier: L.SUPPLIER, credentialsSelector: b.sel, ...L.idOf(b), surName: b.surName, splitPassengers, ...extra }, opts);
const SP = (type, count, passengerIds) => ({ passengerTypeCode: type, count, ...(passengerIds !== undefined ? { passengerIds } : {}) });
tc('EXP-03', 'Exploration', 'Exploration', 'Split endpoint shape: move one adult (no infant) out of a 2 ADT + 1 CHD + 1 INF booking; Retrieve parent and new PNR (no reissue)', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 2, CHD: 1, INF: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const free = bk.paxList.find(p => p.type === 'ADT' && !bk.paxList.some(q => q.parent === p.id));
  const sp = ev.save(await SPLIT(bk, [SP('ADT', 1, [free.id])]), 'Split_FreeAdult');
  ev.note(`Split ${t(sp)}; keys ${Object.keys(sp.res || {}).join(',')}; pnr ${sp.res?.pnr} gdsPNR ${sp.res?.gdsPNR}; passengers ${J(paxOf(sp.res).map(p => p.id + ':' + p.type))}; tickets ${J(tkMap(sp.res))}; price ${J(sp.res?.selectedOffer?.priceDetails, 300)}; isSplitPnrSupported ${J(sp.res?.isSplitPnrSupported)}; voidCapability ${sp.res?.voidCapability}`);
  let kid = null; if (sp.status === 200 && sp.res?.pnr) kid = child(ev, bk, sp);
  const rp = await RT(ev, bk, 'Retrieve_Parent'); ev.note(`parent: ${t(rp)}; passengers ${J(paxOf(rp.res).map(p => p.id + ':' + p.type))}; tickets ${J(tkMap(rp.res))}; price ${J(rp.res?.selectedOffer?.priceDetails, 300)}`);
  if (kid) { const rk = await RT(ev, kid, 'Retrieve_NewPNR'); ev.note(`new PNR: ${t(rk)}; passengers ${J(paxOf(rk.res).map(p => p.id + ':' + p.type))}; tickets ${J(tkMap(rk.res))}; price ${J(rk.res?.selectedOffer?.priceDetails, 300)}`); }
  ev.note(`original price ${J(bk.r0.res?.selectedOffer?.priceDetails, 300)}`);
  return [null, `Split ${t(sp)}`];
});
tc('EXP-04', 'Exploration', 'Exploration', 'SM network/cabins for reissue business cases (Search only)', async (ev) => {
  for (const [o, d, n] of [['CAI', 'JED', 37], ['CAI', 'RUH', 37], ['CAI', 'KWI', 37], ['CAI', 'DXB', 37], ['CAI', 'AMM', 37], ['CAI', 'DMM', 37], ['JED', 'CAI', 40]]) {
    const s = ev.save(await L.search({ searchCriteria: one(o, d, D(n)), passengers: L.paxArray({ ADT: 1 }), applyUpselling: false, isDebug: false }), `Search_${o}-${d}`);
    const sm = (s.res?.offers || []).filter(x => segsOf(s.res, x).every(y => y.marketingCarrierCode === CARRIER));
    const cabs = [...new Set(sm.map(x => L.cabinOf(x)))];
    ev.note(`${o}-${d}: ${t(s)}; ${nOff(s)} offers, ${sm.length} ${CARRIER}; cabins ${cabs.join(',')}; direct ${sm.filter(x => segsOf(s.res, x).length === 1).length}; price range ${sm.length ? Math.min(...sm.map(x => x.priceDetails.totalAmount.amount)) + '-' + Math.max(...sm.map(x => x.priceDetails.totalAmount.amount)) : '-'}`);
  }
  return [null, 'probe'];
});

// ---------- test cases (metadata in split_cases_am.mjs) ----------
const META = (await import('./split_cases_am.mjs')).byId;
const T = (id, fn) => { const m = META[id]; if (!m) throw new Error('no CSV row for ' + id); tc(id, m.area, m.type, m.title, fn); };
const nOff = (r) => r?.res?.offers?.length ?? 0;
const crit = (n = 37) => one(ORIGIN, DEST, D(n));
const A = (bk, i) => ofType(bk, 'ADT')[i];
const infOf = (bk) => bk.paxList.find(p => p.type === 'INF');
const freeAdult = (bk) => bk.paxList.find(p => p.type === 'ADT' && !bk.paxList.some(q => q.parent === p.id))?.id;
const amt = (x) => (x && typeof x === 'object' ? x.amount : x) ?? 0; const r2 = (x) => Math.round(x * 100) / 100; const eq = (a, b) => Math.abs((a ?? 0) - (b ?? 0)) < 0.011;
const codes = (tf) => { const m = {}; for (const t of tf || []) m[t.code] = r2((m[t.code] || 0) + amt(t.amount)); return m; };
const addCodes = (a, b, sg = 1) => { const m = { ...a }; for (const [k, v] of Object.entries(b)) m[k] = r2((m[k] || 0) + sg * v); for (const k of Object.keys(m)) if (eq(m[k], 0)) delete m[k]; return m; };
const sameCodes = (a, b) => !Object.keys(addCodes(a, b, -1)).length;
const PD = (res) => res?.selectedOffer?.priceDetails; const PF = (res) => res?.selectedOffer?.passengerFareBreakdown || [];
const pdS = (pd) => pd ? `${amt(pd.totalAmount)} = base ${amt(pd.totalBaseAmount)} + tax ${amt(pd.totalTaxAmount)}` : 'none';
const countsOf = (res) => { const m = {}; for (const p of paxOf(res)) m[p.type] = (m[p.type] || 0) + 1; return m; };
const ccyOk = (o) => { const s = JSON.stringify(o ?? {}); const c = [...new Set([...s.matchAll(/"currency":"([A-Z]{3})"/g)].map(x => x[1]))]; return c; };
// priceDetails + passengerFareBreakdown arithmetic (any endpoint)
function priceCheck(ev, label, pd, pfb, counts, cid) {
  if (!pd) return ev.check(`${label}: priceDetails present`, 'FAIL', 'priceDetails missing', cid);
  const tot = amt(pd.totalAmount), base = amt(pd.totalBaseAmount), tax = amt(pd.totalTaxAmount), anc = amt(pd.totalAncillariesAmount), seat = amt(pd.totalSelectedSeatsAmount);
  const iss = [];
  if (!eq(tot, base + tax + anc + seat)) iss.push(`total ${tot} != base ${base} + tax ${tax}${anc ? ' + anc ' + anc : ''}${seat ? ' + seats ' + seat : ''} (= ${r2(base + tax + anc + seat)})`);
  const tf = pd.taxesAndFees || []; const tfs = r2(tf.reduce((x, t) => x + amt(t.amount), 0));
  if (tf.length && !eq(tfs, tax)) iss.push(`sum(taxesAndFees) ${tfs} != totalTaxAmount ${tax}`);
  if (!tf.length && tax > 0) iss.push(`taxesAndFees [] while totalTaxAmount ${tax}`);
  const ccy = ccyOk({ pd, pfb }); if (ccy.length > 1) iss.push(`mixed currencies ${ccy.join(',')}`);
  if (pfb?.length) {
    const m = (p) => p.passengerRefId ? 1 : p.passengerQuantity ? p.passengerQuantity : (pfb.filter(x => x.passengerTypeCode === p.passengerTypeCode).length > 1 ? 1 : (counts?.[p.passengerTypeCode] || 1));
    const S = (f) => r2(pfb.reduce((x, p) => x + amt(p[f]) * m(p), 0));
    const st = S('paxTotalAmount'), sb = S('paxBaseAmount'), sx = S('paxTotalTaxAmount');
    if (!eq(st, tot) && !eq(st, tot - anc - seat)) iss.push(`sum(passengers) ${st} != total ${tot}`);
    if (!eq(sb, base)) iss.push(`sum(passenger base) ${sb} != base ${base}`);
    if (!eq(sx, tax)) iss.push(`sum(passenger tax) ${sx} != tax ${tax}`);
    let pc = {}; let anyCodes = false;
    for (const p of pfb) {
      const pt = amt(p.paxTotalAmount), pb = amt(p.paxBaseAmount), px = amt(p.paxTotalTaxAmount), pa = amt(p.paxTotalAncillaryAmount) + amt(p.paxTotalSeatAmount);
      if (!eq(pt, pb + px) && !eq(pt, pb + px + pa)) iss.push(`${p.passengerTypeCode}${p.passengerRefId ? '#' + p.passengerRefId : ''}: ${pt} != ${pb} + ${px}`);
      const ptf = p.taxesAndFees || []; if (ptf.length) { anyCodes = true; const s2 = r2(ptf.reduce((x, t) => x + amt(t.amount), 0)); if (!eq(s2, px)) iss.push(`${p.passengerTypeCode}${p.passengerRefId ? '#' + p.passengerRefId : ''}: sum(taxesAndFees) ${s2} != paxTotalTaxAmount ${px}`); pc = addCodes(pc, Object.fromEntries(Object.entries(codes(ptf)).map(([k, v]) => [k, v * m(p)]))); }
      else if (px > 0) iss.push(`${p.passengerTypeCode}${p.passengerRefId ? '#' + p.passengerRefId : ''}: taxesAndFees [] while paxTotalTaxAmount ${px}`);
    }
    if (anyCodes && tf.length && !sameCodes(pc, codes(tf))) iss.push(`per-code sum of passengers ${J(pc)} != priceDetails codes ${J(codes(tf))}`);
    const want = Object.keys(counts || {}).filter(k => counts[k] > 0); const have = [...new Set(pfb.map(p => p.passengerTypeCode))];
    if (want.some(w => !have.includes(w))) iss.push(`passenger types ${have.join(',')} miss ${want.filter(w => !have.includes(w)).join(',')}`);
  }
  return ev.ok(`${label}: priceDetails and passengerFareBreakdown add up`, !iss.length, iss.join('; ') || `${pdS(pd)}; ${pfb?.length || 0} passenger entries add up; tax codes ${tf.length}`, cid);
}
// modifyPrice arithmetic
function mpCheck(ev, label, mp, cid) {
  if (!mp) return ev.check(`${label}: modifyPrice present`, 'FAIL', 'modifyPrice missing', cid);
  const tp = amt(mp.totalPayable), wp = amt(mp.totalPayableWithoutPenalty), bd = amt(mp.baseDifference), td = amt(mp.taxDifference), pen = amt(mp.penalty); const iss = [];
  if (!eq(tp, wp + pen)) iss.push(`totalPayable ${tp} != withoutPenalty ${wp} + penalty ${pen}`);
  if (!eq(wp, bd + td) && !(wp === 0 && bd + td < 0)) iss.push(`withoutPenalty ${wp} != baseDifference ${bd} + taxDifference ${td}`);
  if (tp < 0) iss.push(`totalPayable negative ${tp}`);
  if (pen < 0) iss.push(`penalty negative ${pen}`);
  const tf = mp.taxesAndFees || []; if (!tf.length && td !== 0) iss.push(`taxesAndFees [] while taxDifference ${td}`); if (tf.length && !eq(r2(tf.reduce((x, t) => x + amt(t.amount), 0)), td)) iss.push(`sum(taxesAndFees) != taxDifference ${td}`);
  const pf = mp.passengerFareBreakdown || [];
  if (pf.length) {
    const S = (f) => r2(pf.reduce((x, p) => x + amt(p[f]) * (p.passengerQuantity ?? 1), 0));
    if (!eq(S('paxTotalAmount'), tp)) iss.push(`sum(pax paxTotalAmount x qty) ${S('paxTotalAmount')} != totalPayable ${tp}`);
    if (!eq(S('paxBaseAmount'), bd)) iss.push(`sum(pax base x qty) ${S('paxBaseAmount')} != baseDifference ${bd}`);
    if (!eq(S('paxTotalTaxAmount'), td)) iss.push(`sum(pax tax x qty) ${S('paxTotalTaxAmount')} != taxDifference ${td}`);
    if (!eq(S('penalty'), pen)) iss.push(`sum(pax penalty x qty) ${S('penalty')} != penalty ${pen}`);
    for (const p of pf) if (!eq(amt(p.paxTotalAmount), amt(p.paxBaseAmount) + amt(p.paxTotalTaxAmount) + amt(p.penalty)) && amt(p.paxBaseAmount) + amt(p.paxTotalTaxAmount) >= 0) iss.push(`${p.passengerTypeCode}: ${amt(p.paxTotalAmount)} != ${amt(p.paxBaseAmount)} + ${amt(p.paxTotalTaxAmount)} + penalty ${amt(p.penalty)}`);
  }
  return ev.ok(`${label}: modifyPrice adds up`, !iss.length, iss.join('; ') || `totalPayable ${tp} = base ${bd} + tax ${td} + penalty ${pen}; ${pf.map(p => `${p.passengerTypeCode}x${p.passengerQuantity}: ${amt(p.paxTotalAmount)} (pen ${amt(p.penalty)})`).join(', ')}`, cid);
}
const mpS = (mp) => mp ? `payable ${amt(mp.totalPayable)} (base ${amt(mp.baseDifference)}, tax ${amt(mp.taxDifference)}, penalty ${amt(mp.penalty)}, withoutPenalty ${amt(mp.totalPayableWithoutPenalty)})` : 'none';
const sameMp = (a, b) => a && b && ['totalPayable', 'totalPayableWithoutPenalty', 'baseDifference', 'taxDifference', 'penalty'].every(k => eq(amt(a[k]), amt(b[k])));
const samePd = (a, b) => a && b && ['totalAmount', 'totalBaseAmount', 'totalTaxAmount'].every(k => eq(amt(a[k]), amt(b[k])));
const flights = (res) => Object.values(res?.flightSegments || {}).map(s => `${s.marketingCarrierCode}${String(s.marketingFlightNumber).replace(/^0+/, '')} ${s.origin}-${s.destination} ${String(s.departureDateTime).slice(0, 16)}`).sort();
const infLinks = (res) => paxOf(res).filter(p => p.type === 'INF').map(p => ({ id: p.id, parent: p.parent, ok: !!p.parent && paxOf(res).some(q => q.id === p.parent && q.type === 'ADT') }));
const offerFam = (o) => o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId || '';
const smOnly = (res, o) => segsOf(res, o).every(x => x.marketingCarrierCode === CARRIER);
const offerKey = (res, o) => segsOf(res, o).map(s => `${String(s.marketingFlightNumber).replace(/^0+/, '')}@${String(s.departureDateTime).slice(0, 16)}`).join('+');

// ---- split helpers ----
async function doSplit(ev, bk, sps, label = 'Split', extra = {}, opts) {
  const sp = ev.save(await SPLIT(bk, sps, extra, opts), label);
  let kid = null;
  if (sp.status === 200 && sp.res?.pnr) { kid = child(ev, bk, sp); kid.mode = bk.mode; kid.paxList = paxOf(sp.res); kid.pax = countsOf(sp.res); kid.r0 = { res: sp.res }; ev.note(`${label}: new PNR ${kid.pnr} gdsPNR ${kid.gdsPNR}; passengers ${J(kid.paxList.map(p => p.id + ':' + p.type + (p.parent ? '>' + p.parent : '')))}; tickets ${J(tkMap(sp.res))}; price ${pdS(PD(sp.res))}; isSplitPnrSupported ${J(sp.res?.isSplitPnrSupported)}; voidCapability ${sp.res?.voidCapability}`); }
  return { sp, kid };
}
const noSplit = (ev, name, sp, okStatus = [400, 401, 403, 404, 409, 422]) => ev.ok(name, okStatus.includes(sp.status) && !sp.res?.pnr && !rawXml(sp), `${t(sp)}${sp.res?.pnr ? '; NEW PNR CREATED ' + sp.res.pnr : ''}${rawXml(sp) ? '; raw supplier payload in body' : ''}`, sp.correlationId);
// full split verification: orig = Retrieve before split (res), moved = ids expected on the new PNR
async function splitVerify(ev, bk, kid, sp, orig, moved, tag = '') {
  const rp = await RT(ev, bk, `${tag}Retrieve_Parent`); const rk = await RT(ev, kid, `${tag}Retrieve_NewPNR`);
  const P0 = paxOf(orig).map(p => p.id).sort(), PK = paxOf(rk.res).map(p => p.id).sort(), PP = paxOf(rp.res).map(p => p.id).sort();
  const stay = P0.filter(x => !moved.includes(x)).sort();
  ev.ok(`${tag}new PNR is a different booking (pnr and gdsPNR)`, kid.pnr !== bk.pnr && (kid.gdsPNR || '') !== (bk.gdsPNR || ''), `parent ${bk.pnr}/${bk.gdsPNR}; new ${kid.pnr}/${kid.gdsPNR}`, sp.correlationId);
  ev.ok(`${tag}new PNR holds exactly the moved passengers`, rk.status === 200 && J(PK) === J([...moved].sort()), `new ${J(PK)} vs moved ${J([...moved].sort())}`, rk.correlationId);
  ev.ok(`${tag}parent keeps exactly the other passengers`, rp.status === 200 && J(PP) === J(stay), `parent ${J(PP)} vs expected ${J(stay)}`, rp.correlationId);
  const t0 = tkMap(orig), tk1 = tkMap(rk.res), tp = tkMap(rp.res); const num = (s) => String(s || '').split('(')[0];
  ev.ok(`${tag}every passenger keeps its original ticket number`, [...PK.map(id => num(tk1[id]) === num(t0[id])), ...PP.map(id => num(tp[id]) === num(t0[id]))].every(Boolean), `original ${J(t0)}; new ${J(tk1)}; parent ${J(tp)}`, rk.correlationId);
  ev.ok(`${tag}same flights on the new PNR and the parent`, J(flights(rk.res)) === J(flights(orig)) && J(flights(rp.res)) === J(flights(orig)), `original ${J(flights(orig))}; new ${J(flights(rk.res))}; parent ${J(flights(rp.res))}`, rk.correlationId);
  const p0 = PD(orig), pk = PD(rk.res), pp = PD(rp.res);
  const partOk = ['totalAmount', 'totalBaseAmount', 'totalTaxAmount'].every(k => eq(amt(pk?.[k]) + amt(pp?.[k]), amt(p0?.[k])));
  const codeOk = sameCodes(addCodes(codes(pk?.taxesAndFees), codes(pp?.taxesAndFees)), codes(p0?.taxesAndFees));
  ev.ok(`${tag}prices partitioned: new + parent = original (total, base, tax, each tax code)`, partOk && codeOk, `original ${pdS(p0)}; new ${pdS(pk)}; parent ${pdS(pp)}${codeOk ? '' : '; tax codes new+parent ' + J(addCodes(codes(pk?.taxesAndFees), codes(pp?.taxesAndFees))) + ' vs original ' + J(codes(p0?.taxesAndFees))}`, rk.correlationId);
  const f0 = Object.fromEntries(PF(orig).filter(p => p.passengerRefId).map(p => [p.passengerRefId, `${amt(p.paxTotalAmount)}/${amt(p.paxBaseAmount)}/${amt(p.paxTotalTaxAmount)}`]));
  const f1 = Object.fromEntries([...PF(rk.res), ...PF(rp.res)].filter(p => p.passengerRefId).map(p => [p.passengerRefId, `${amt(p.paxTotalAmount)}/${amt(p.paxBaseAmount)}/${amt(p.paxTotalTaxAmount)}`]));
  ev.ok(`${tag}each passenger keeps its fare breakdown (total/base/tax)`, Object.keys(f0).length > 0 && Object.keys(f0).every(k => f0[k] === f1[k]), `original ${J(f0)}; after ${J(f1)}`, rk.correlationId);
  priceCheck(ev, `${tag}new PNR Retrieve`, pk, PF(rk.res), countsOf(rk.res), rk.correlationId);
  priceCheck(ev, `${tag}parent Retrieve`, pp, PF(rp.res), countsOf(rp.res), rp.correlationId);
  const links = [...infLinks(rk.res), ...infLinks(rp.res)];
  if (paxOf(orig).some(p => p.type === 'INF')) ev.ok(`${tag}every infant stays linked (parentPaxRefId) to an adult on its PNR`, links.length && links.every(l => l.ok), `infants ${J(links)}`, rp.correlationId);
  ev.ok(`${tag}Split response = Retrieve of the new PNR (passengers, tickets, price)`, sp.res?.pnr === kid.pnr && J(paxOf(sp.res).map(p => p.id).sort()) === J(PK) && J(tkMap(sp.res)) === J(tk1) && samePd(PD(sp.res), pk), `split ${pdS(PD(sp.res))} tickets ${J(tkMap(sp.res))}; retrieve ${pdS(pk)} tickets ${J(tk1)}`, sp.correlationId);
  ev.ok(`${tag}contacts copied to the new PNR`, JSON.stringify(rk.res?.contacts ?? rk.res?.contactsList ?? {}).length > 10, J(rk.res?.contacts ?? rk.res?.contactsList, 200), rk.correlationId);
  ev.ok(`${tag}isSplitPnrSupported is true on PNRs the Split endpoint handles`, orig.isSplitPnrSupported === true, `original ${J(orig.isSplitPnrSupported)}; new ${J(rk.res?.isSplitPnrSupported)}; parent ${J(rp.res?.isSplitPnrSupported)}`, rk.correlationId);
  ev.note(`${tag}bookingStatus original ${orig.bookingStatus}; new ${rk.res?.bookingStatus}; parent ${rp.res?.bookingStatus}; voidCapability new ${rk.res?.voidCapability} parent ${rp.res?.voidCapability}`);
  return { rp, rk };
}

// ---- reissue chain on one PNR with pricing checks ----
// opts: crit (searchCriteria), pick(rs) -> offer, tag, search (true: V2 Search reference for the chosen flight)
async function reissue(ev, bk, { criteria = crit(), pick = null, tag = '', search = true } = {}) {
  const before = await RT(ev, bk, `${tag}Retrieve_BeforeReissue`); const b0 = before.res; const counts = countsOf(b0);
  const el = await EL(ev, bk, `${tag}Eligibility`); ev.ok(`${tag}Eligibility isChangeable = true`, el.status === 200 && el.res?.isChangeable === true, `${t(el)} ${J(el.res)}`, el.correlationId);
  const rs = await RS(ev, bk, criteria, L.paxArray(counts), `${tag}Reshop`);
  if (rs.status !== 200 || !nOff(rs)) { ev.check(`${tag}Reshop returns offers`, 'FAIL', `${t(rs)}; ${nOff(rs)} offers`, rs.correlationId); return { failed: `Reshop ${t(rs)}`, rs, before }; }
  const sm = rs.res.offers.filter(o => smOnly(rs.res, o)); const direct = sm.filter(o => segsOf(rs.res, o).length === criteria.length);
  const offer = (pick && pick(rs, direct.length ? direct : sm)) || direct[0] || sm[0] || rs.res.offers[0];
  ev.note(`${tag}Reshop ${nOff(rs)} offers (${sm.length} ${CARRIER}); chosen ${itin(rs.res, offer)} family ${offerFam(offer)} rbd ${L.rbdOf(offer)}; priceDetails ${pdS(offer.priceDetails)}; ${mpS(offer.modifyPrice)}`);
  priceCheck(ev, `${tag}Reshop offer`, offer.priceDetails, offer.passengerFareBreakdown, counts, rs.correlationId);
  mpCheck(ev, `${tag}Reshop offer`, offer.modifyPrice, rs.correlationId);
  const o0 = PD(b0); const n0 = offer.priceDetails;
  ev.ok(`${tag}Reshop baseDifference = new base - original base`, eq(amt(offer.modifyPrice?.baseDifference), amt(n0?.totalBaseAmount) - amt(o0?.totalBaseAmount)) || (amt(n0?.totalBaseAmount) < amt(o0?.totalBaseAmount) && amt(offer.modifyPrice?.baseDifference) <= 0), `new base ${amt(n0?.totalBaseAmount)} - original ${amt(o0?.totalBaseAmount)} = ${r2(amt(n0?.totalBaseAmount) - amt(o0?.totalBaseAmount))}; reported ${amt(offer.modifyPrice?.baseDifference)}`, rs.correlationId);
  ev.ok(`${tag}Reshop taxDifference = new tax - original tax`, eq(amt(offer.modifyPrice?.taxDifference), amt(n0?.totalTaxAmount) - amt(o0?.totalTaxAmount)) || (amt(n0?.totalTaxAmount) < amt(o0?.totalTaxAmount) && amt(offer.modifyPrice?.taxDifference) <= 0), `new tax ${amt(n0?.totalTaxAmount)} - original ${amt(o0?.totalTaxAmount)} = ${r2(amt(n0?.totalTaxAmount) - amt(o0?.totalTaxAmount))}; reported ${amt(offer.modifyPrice?.taxDifference)}`, rs.correlationId);
  const rp = await RPo(ev, rs, offer, `${tag}Reprice`);
  if (rp.status !== 200) { ev.check(`${tag}Reprice 200`, 'FAIL', t(rp), rp.correlationId); return { failed: `Reprice ${t(rp)}`, rs, offer, rp, before }; }
  const so = rp.res.selectedOffer; ev.note(`${tag}Reprice priceDetails ${pdS(so?.priceDetails)}; ${mpS(so?.modifyPrice)}`);
  priceCheck(ev, `${tag}Reprice selectedOffer`, so?.priceDetails, so?.passengerFareBreakdown, counts, rp.correlationId);
  mpCheck(ev, `${tag}Reprice`, so?.modifyPrice, rp.correlationId);
  ev.ok(`${tag}Reprice amounts = Reshop offer amounts`, sameMp(so?.modifyPrice, offer.modifyPrice) && samePd(so?.priceDetails, offer.priceDetails), `Reshop ${pdS(offer.priceDetails)}, ${mpS(offer.modifyPrice)} | Reprice ${pdS(so?.priceDetails)}, ${mpS(so?.modifyPrice)}`, rp.correlationId);
  const ex = await EX(ev, bk, rp, `${tag}Exchange`);
  if (ex.status !== 200) { ev.check(`${tag}Exchange 200`, 'FAIL', t(ex), ex.correlationId); return { failed: `Exchange ${t(ex)}`, rs, offer, rp, ex, before }; }
  const emp = ex.res?.selectedOffer?.modifyPrice ?? ex.res?.modifyPrice;
  ev.note(`${tag}Exchange pnr ${ex.res?.pnr} originalPnr ${J(ex.res?.originalPnr)} voidCapability ${J(ex.res?.voidCapability)}; priceDetails ${pdS(PD(ex.res))}; ${mpS(emp)}; tickets ${J(tkMap(ex.res))}`);
  ev.ok(`${tag}Exchange on the same PNR, originalPnr null`, (!ex.res?.pnr || ex.res.pnr === bk.pnr) && ex.res?.originalPnr == null, `pnr ${ex.res?.pnr} (booking ${bk.pnr}); originalPnr ${J(ex.res?.originalPnr)}`, ex.correlationId);
  if (emp) ev.ok(`${tag}Exchange charges what Reprice quoted`, sameMp(emp, so?.modifyPrice), `Reprice ${mpS(so?.modifyPrice)} | Exchange ${mpS(emp)}`, ex.correlationId);
  if (PD(ex.res)) priceCheck(ev, `${tag}Exchange`, PD(ex.res), PF(ex.res), counts, ex.correlationId);
  const after = await RT(ev, bk, `${tag}Retrieve_AfterExchange`); const a0 = after.res; const pa = PD(a0);
  priceCheck(ev, `${tag}Retrieve after Exchange`, pa, PF(a0), counts, after.correlationId);
  ev.ok(`${tag}post-exchange booking price = new fare quoted by Reprice`, eq(amt(pa?.totalAmount), amt(so?.priceDetails?.totalAmount)), `Retrieve ${pdS(pa)} vs Reprice ${pdS(so?.priceDetails)}`, after.correlationId);
  const realBase = r2(amt(pa?.totalBaseAmount) - amt(o0?.totalBaseAmount)), realTax = r2(amt(pa?.totalTaxAmount) - amt(o0?.totalTaxAmount)); const codeDiff = addCodes(codes(pa?.taxesAndFees), codes(o0?.taxesAndFees), -1);
  ev.note(`${tag}tax/base difference original -> reissued booking: base ${realBase}, tax ${realTax}, per code ${J(codeDiff)}; original ${pdS(o0)} -> reissued ${pdS(pa)}`);
  if (realTax >= 0) ev.ok(`${tag}Reprice taxDifference = tax of the reissued booking - original tax`, eq(amt(so?.modifyPrice?.taxDifference), realTax), `real ${realTax} (per code ${J(codeDiff)}); Reprice ${amt(so?.modifyPrice?.taxDifference)}`, after.correlationId);
  if (realBase >= 0) ev.ok(`${tag}Reprice baseDifference = base of the reissued booking - original base`, eq(amt(so?.modifyPrice?.baseDifference), realBase), `real ${realBase}; Reprice ${amt(so?.modifyPrice?.baseDifference)}`, after.correlationId);
  const tb = tkMap(b0), ta = tkMap(a0); const num = (s) => String(s || '').split('(')[0];
  ev.ok(`${tag}every passenger has a new ticket number after the Exchange`, Object.keys(tb).length && Object.keys(tb).every(k => ta[k] && num(ta[k]) !== num(tb[k])), `before ${J(tb)} after ${J(ta)}`, after.correlationId);
  const want = criteria.map(c => `${c.origin}-${c.destination} ${c.date.slice(0, 10)}`); const have = flights(a0);
  ev.ok(`${tag}post-exchange booking shows the new itinerary`, want.every(w => have.some(h => h.includes(w.split(' ')[0]) && h.includes(w.split(' ')[1]))), `want ${J(want)} have ${J(have)}`, after.correlationId);
  if (paxOf(b0).some(p => p.type === 'INF')) ev.ok(`${tag}infant still linked to its adult after the Exchange`, infLinks(a0).every(l => l.ok), `infants ${J(infLinks(a0))}`, after.correlationId);
  ev.note(`${tag}voidCapability after Exchange: ${a0?.voidCapability}; isSplitPnrSupported ${J(a0?.isSplitPnrSupported)}`);
  if (search) { // V2 Search reference for the chosen flight + family
    const s = ev.save(await L.search({ searchCriteria: criteria, passengers: L.paxArray(counts), applyUpselling: false, isDebug: false }), `${tag}Search_NewItinerary_Reference`);
    const ref = (s.res?.offers || []).find(o => offerKey(s.res, o) === offerKey(rs.res, offer) && offerFam(o) === offerFam(offer));
    ev.note(`${tag}V2 Search for the same flight/family: ${ref ? pdS(ref.priceDetails) : 'not found'} vs reissued booking ${pdS(pa)}`);
    if (ref) ev.ok(`${tag}new fare = V2 Search price for the same flight and fare family`, eq(amt(ref.priceDetails?.totalAmount), amt(pa?.totalAmount)), `Search ${pdS(ref.priceDetails)} vs booking ${pdS(pa)}`, s.correlationId);
  }
  return { rs, offer, rp, ex, after, before };
}
const RPo = (ev, rs, offer, label) => L.reprice({ credentialsSelector: SEL, responseId: rs.res.responseId, selectedOfferId: offer.offerId }).then(r => ev.save(r, label));
async function voidIn(ev, bk, tag = '') {
  const r = await RT(ev, bk, `${tag}Retrieve_BeforeVoid`); const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided');
  const v = ev.save(await L.voidTickets({ ...ids(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }), `${tag}Void`);
  const r2_ = await RT(ev, bk, `${tag}Retrieve_AfterVoid`);
  if (v.status === 200) bk.voided = true; L.saveState(st); return { r, v, r2: r2_ };
}
// ---- capability ----
T('AM-SPL-CAP-01', async (ev) => {
  const s = ev.save(await L.search({ searchCriteria: one(ORIGIN, DEST, D(30)), passengers: L.paxArray({ ADT: 2, CHD: 1, INF: 1 }), applyUpselling: false, isDebug: false }), 'Search_2ADT_1CHD_1INF');
  const sm = (s.res?.offers || []).filter(o => smOnly(s.res, o));
  ev.ok('Search 200 with at least one SM offer', s.status === 200 && sm.length > 0, `${t(s)}; ${nOff(s)} offers, ${sm.length} SM`, s.correlationId);
  for (const o of sm.slice(0, 3)) priceCheck(ev, `Search offer ${offerFam(o)} ${itin(s.res, o).slice(0, 40)}`, o.priceDetails, o.passengerFareBreakdown, { ADT: 2, CHD: 1, INF: 1 }, s.correlationId);
  return [null, `${nOff(s)} offers`];
});
T('AM-SPL-CAP-02', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const r = bk.r0.res; ev.ok('every passenger has a ticket', L.tickets(r).length === bk.paxList.length, `${bk.paxList.length} passengers, tickets ${J(tkMap(r))}`, bk.r0.correlationId);
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])], 'Split_1of2');
  ev.ok('isSplitPnrSupported is a boolean', typeof r?.isSplitPnrSupported === 'boolean', `isSplitPnrSupported ${J(r?.isSplitPnrSupported)}`, bk.r0.correlationId);
  ev.ok('isSplitPnrSupported matches what the Split endpoint does (true when Split succeeds)', (sp.status === 200) === (r?.isSplitPnrSupported === true), `Retrieve isSplitPnrSupported ${J(r?.isSplitPnrSupported)}; Split ${t(sp)}${kid ? ' -> new PNR ' + kid.pnr : ''}`, sp.correlationId);
  return [null, `isSplitPnrSupported ${J(r?.isSplitPnrSupported)}; Split ${sp.status}`];
});
T('AM-SPL-CAP-03', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const e0 = await EL(ev, bk, 'Eligibility_Original'); ev.ok('original booking: Eligibility isChangeable = true', e0.status === 200 && e0.res?.isChangeable === true, `${t(e0)} ${J(e0.res)}`, e0.correlationId);
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const e1 = await EL(ev, kid, 'Eligibility_NewPNR'); ev.ok('new (split) PNR: Eligibility isChangeable = true', e1.status === 200 && e1.res?.isChangeable === true, `${t(e1)} ${J(e1.res)}`, e1.correlationId);
  const e2 = await EL(ev, bk, 'Eligibility_Parent'); ev.ok('parent PNR after the split: Eligibility isChangeable = true', e2.status === 200 && e2.res?.isChangeable === true, `${t(e2)} ${J(e2.res)}`, e2.correlationId);
  return [null, `${e0.status}/${e1.status}/${e2.status}`];
});
T('AM-SPL-CAP-04', async (ev) => {
  const { bk, blocked } = await book(ev, { mode: 'Hold' }); if (!bk) return ['BLOCKED', blocked];
  const el = await EL(ev, bk); ev.ok('held booking: Eligibility isChangeable = false (or rejected)', (el.status === 200 && el.res?.isChangeable === false) || rejected(el), `${t(el)} ${J(el.res)}`, el.correlationId);
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])], 'Split_OnHold');
  ev.ok('Split of a held booking: 200 with a new held PNR, or a clear 4xx (no 5xx, no raw XML)', (sp.status === 200 && !!kid) || (rejected(sp) && !rawXml(sp)), `${t(sp)}${kid ? '; new PNR ' + kid.pnr + ' status ' + sp.res?.bookingStatus + ' hold until ' + sp.res?.holdExpirationDate : ''}`, sp.correlationId);
  if (kid) { const rp = await RT(ev, bk, 'Retrieve_Parent'); ev.note(`parent after split: ${rp.res?.bookingStatus} hold ${rp.res?.holdExpirationDate}; new ${sp.res?.bookingStatus} hold ${sp.res?.holdExpirationDate}`); ev.ok('held split keeps both PNRs on hold with the same hold expiry', rp.res?.bookingStatus === sp.res?.bookingStatus && rp.res?.holdExpirationDate === sp.res?.holdExpirationDate, `parent ${rp.res?.bookingStatus} ${rp.res?.holdExpirationDate} / new ${sp.res?.bookingStatus} ${sp.res?.holdExpirationDate}`, rp.correlationId); }
  for (const p of [kid, bk].filter(Boolean)) { const c = ev.save(await L.cancelAfterHold({ ...ids(p), surName: p.surName }), `CancelAfterHold_${p.pnr}`); if (c.status === 200) p.voided = true; ev.ok(`CancelAfterHold ${p.pnr} 200`, c.status === 200, t(c), c.correlationId); }
  L.saveState(st); return [null, `Eligibility ${t(el)}; Split ${sp.status}`];
});
// ---- split positive ----
const splitCase = (pax, pick, movedOf, tag) => async (ev) => {
  const { bk, blocked } = await book(ev, { pax }); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, pick(bk), `Split_${tag}`);
  ev.ok('Split 200 with a new PNR', sp.status === 200 && !!kid, t(sp), sp.correlationId); if (!kid) return [null, `Split ${t(sp)}`];
  await splitVerify(ev, bk, kid, sp, bk.r0.res, movedOf(bk));
  return [null, `Split ${t(sp)} -> ${kid.pnr}`];
};
T('AM-SPL-POS-01', splitCase({ ADT: 2 }, (bk) => [SP('ADT', 1, [A(bk, 1)])], (bk) => [A(bk, 1)], '1of2'));
T('AM-SPL-POS-02', splitCase({ ADT: 3 }, (bk) => [SP('ADT', 1, [A(bk, 2)])], (bk) => [A(bk, 2)], '1of3'));
T('AM-SPL-POS-03', splitCase({ ADT: 3 }, (bk) => [SP('ADT', 2, [A(bk, 1), A(bk, 2)])], (bk) => [A(bk, 1), A(bk, 2)], '2of3'));
T('AM-SPL-POS-04', splitCase({ ADT: 2, INF: 1 }, (bk) => [SP('ADT', 1, [infOf(bk).parent])], (bk) => [infOf(bk).parent, infOf(bk).id], 'AdultOnly_InfantFollows'));
T('AM-SPL-POS-05', splitCase({ ADT: 2, INF: 1 }, (bk) => [SP('ADT', 1, [infOf(bk).parent]), SP('INF', 1, [infOf(bk).id])], (bk) => [infOf(bk).parent, infOf(bk).id], 'AdultAndInfant'));
T('AM-SPL-POS-06', splitCase({ ADT: 2, CHD: 1 }, (bk) => [SP('ADT', 1, [A(bk, 1)]), SP('CHD', 1, ofType(bk, 'CHD'))], (bk) => [A(bk, 1), ...ofType(bk, 'CHD')], 'AdultAndChild'));
T('AM-SPL-POS-07', splitCase({ ADT: 2, CHD: 1, INF: 1 }, (bk) => [SP('ADT', 1, [freeAdult(bk)])], (bk) => [freeAdult(bk)], 'FreeAdult_Mixed'));
T('AM-SPL-POS-08', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const before = await RT(ev, bk, 'Retrieve_Parent_BeforeReissue');
  const c = await reissue(ev, kid, { tag: 'New_' }); if (c.failed) return [null, c.failed];
  ev.ok('reissue of the new PNR priced for its 1 adult only', (c.rp.res?.selectedOffer?.modifyPrice?.passengerFareBreakdown || []).reduce((x, p) => x + (p.passengerQuantity ?? 1), 0) === 1, `modifyPrice breakdown ${J((c.rp.res?.selectedOffer?.modifyPrice?.passengerFareBreakdown || []).map(p => p.passengerTypeCode + 'x' + p.passengerQuantity))}`, c.rp.correlationId);
  const after = await RT(ev, bk, 'Retrieve_Parent_AfterChildReissue');
  ev.ok('parent unchanged by the reissue of the new PNR (passenger, ticket, flight, price)', J(tkMap(after.res)) === J(tkMap(before.res)) && J(flights(after.res)) === J(flights(before.res)) && samePd(PD(after.res), PD(before.res)), `before ${J(tkMap(before.res))} ${pdS(PD(before.res))} / after ${J(tkMap(after.res))} ${pdS(PD(after.res))}`, after.correlationId);
  // E2E-02 data: void after the reissue of a split PNR
  const { r, v } = await voidIn(ev, kid, 'New_PostExchange_');
  ev.note(`void after reissue of the split PNR: voidCapability ${r.res?.voidCapability}; Void ${t(v)}`);
  return [null, `child reissue ${c.ex?.status}`];
});
T('AM-SPL-POS-09', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const k0 = await RT(ev, kid, 'Retrieve_NewPNR_BeforeReissue');
  const c = await reissue(ev, bk, { tag: 'Parent_' }); if (c.failed) return [null, c.failed];
  ev.ok('reissue of the parent priced for its remaining adult only', (c.rp.res?.selectedOffer?.modifyPrice?.passengerFareBreakdown || []).reduce((x, p) => x + (p.passengerQuantity ?? 1), 0) === 1, `modifyPrice breakdown ${J((c.rp.res?.selectedOffer?.modifyPrice?.passengerFareBreakdown || []).map(p => p.passengerTypeCode + 'x' + p.passengerQuantity))}`, c.rp.correlationId);
  const k1 = await RT(ev, kid, 'Retrieve_NewPNR_AfterParentReissue');
  ev.ok('split PNR unchanged by the reissue of the parent', J(tkMap(k1.res)) === J(tkMap(k0.res)) && J(flights(k1.res)) === J(flights(k0.res)) && samePd(PD(k1.res), PD(k0.res)), `before ${J(tkMap(k0.res))} ${pdS(PD(k0.res))} / after ${J(tkMap(k1.res))} ${pdS(PD(k1.res))}`, k1.correlationId);
  return [null, `parent reissue ${c.ex?.status}`];
});
T('AM-SPL-POS-10', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const c1 = await reissue(ev, kid, { tag: 'New_', criteria: crit(37), search: false });
  const c2 = await reissue(ev, bk, { tag: 'Parent_', criteria: crit(38), search: false });
  ev.ok('both PNRs reissued independently to their own dates', c1.ex?.status === 200 && c2.ex?.status === 200 && J(flights(c1.after?.res)) !== J(flights(c2.after?.res)), `new ${J(flights(c1.after?.res))}; parent ${J(flights(c2.after?.res))}`, c2.ex?.correlationId);
  return [null, `${c1.ex?.status}/${c2.ex?.status}`];
});
T('AM-SPL-POS-11', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c = await reissue(ev, bk, { search: false }); if (c.failed) return [null, c.failed];
  const r1 = c.after;
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])], 'Split_AfterReissue');
  ev.ok('Split 200 on a reissued booking', sp.status === 200 && !!kid, t(sp), sp.correlationId);
  if (kid) await splitVerify(ev, bk, kid, sp, r1.res, [A(bk, 1)], 'AfterReissue_');
  return [null, `Split after reissue ${t(sp)}`];
});
T('AM-SPL-POS-12', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 3 } }); if (!bk) return ['BLOCKED', blocked];
  const s1 = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 2)])], 'Split_First'); if (!s1.kid) return ['BLOCKED', `Split ${t(s1.sp)}`];
  const mid = await RT(ev, bk, 'Retrieve_Parent_AfterFirst');
  const s2 = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])], 'Split_Second');
  ev.ok('second split from the parent 200 with another new PNR', s2.sp.status === 200 && s2.kid && s2.kid.pnr !== s1.kid.pnr, t(s2.sp), s2.sp.correlationId);
  if (s2.kid) await splitVerify(ev, bk, s2.kid, s2.sp, mid.res, [A(bk, 1)], 'Second_');
  return [null, `${s1.sp.status}/${s2.sp.status}`];
});
T('AM-SPL-POS-13', splitCase({ ADT: 9 }, (bk) => [SP('ADT', 1, [A(bk, 8)])], (bk) => [A(bk, 8)], '1of9'));
T('AM-SPL-POS-14', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const sp = ev.save(await L.call('POST', 'api/v2/FlightBooking/Split', { supplier: L.SUPPLIER, credentialsSelector: bk.sel, pnr: bk.pnr, bookingToken: bk.bookingToken, splitPassengers: [SP('ADT', 1, [A(bk, 1)])] }), 'Split_NoGdsPnr_NoSurname');
  if (sp.status === 200 && sp.res?.pnr) { const k = child(ev, bk, sp); k.paxList = paxOf(sp.res); }
  ev.ok('Split without gdsPNR/surName: 200, or a clear 400 naming the field', sp.status === 200 || (sp.status === 400 && /gds|sur/i.test(errOf(sp))), t(sp), sp.correlationId);
  return [null, t(sp)];
});
T('AM-SPL-POS-15', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const c = await reissue(ev, bk); return [null, c.failed || `Exchange ${c.ex?.status}`];
});
// ---- split negative ----
const negSplit = (pax, reqs) => async (ev) => {
  const { bk, blocked } = await book(ev, { pax }); if (!bk) return ['BLOCKED', blocked];
  const out = []; let moved = []; // passengers legitimately moved by a split the case allows (e.g. NEG-07 lower-case id accepted)
  for (const [label, name, build, check] of reqs(bk)) {
    const sp = ev.save(await build(bk), label);
    if (sp.status === 200 && sp.res?.pnr && sp.res.pnr !== bk.pnr) { const k = child(ev, bk, sp); k.paxList = paxOf(sp.res); ev.note(`${label}: NEW PNR ${k.pnr} created with ${J(paxOf(sp.res).map(p => p.id + ':' + p.type))}`); }
    const nk = ev.checks.length; (check || ((e, r) => noSplit(e, name, r)))(ev, sp, bk); out.push(`${label} ${sp.status}`);
    if (sp.status === 200 && sp.res?.pnr && sp.res.pnr !== bk.pnr && ev.checks.slice(nk).every(k => k.verdict === 'PASS')) moved.push(...paxOf(sp.res).map(p => p.id));
  }
  const r = await RT(ev, bk, 'Retrieve_After'); const keep = bk.paxList.map(p => p.id).filter(x => !moved.includes(x)); const tk0 = Object.fromEntries(Object.entries(tkMap(bk.r0.res)).filter(([k]) => !moved.includes(k)));
  ev.ok(moved.length ? `original booking keeps every passenger not moved by the accepted split (${moved.join(',')} moved) and their tickets` : 'original booking still holds every passenger and ticket', J(paxOf(r.res).map(p => p.id).sort()) === J(keep.sort()) && J(tkMap(r.res)) === J(tk0), `passengers ${J(paxOf(r.res).map(p => p.id))}; tickets ${J(tkMap(r.res))}`, r.correlationId);
  return [null, out.join(', ')];
};
const S1 = (b, sps, extra = {}, opts) => SPLIT(b, sps, extra, opts);
T('AM-SPL-NEG-01', negSplit({ ADT: 2 }, (bk) => [['Split_UnknownId', '', (b) => S1(b, [SP('ADT', 1, ['PAX99'])]), (ev, r, b) => {
  noSplit(ev, 'unknown passengerId PAX99 rejected (4xx, no new PNR)', r);
  const body = JSON.stringify(r.res ?? ''); const leak = b.paxList.map(p => p.id).filter(x => body.includes(`"${x}"`) || body.includes(` ${x} `));
  ev.ok('error reveals no passenger ids of the booking', !leak.length, `leaked ${leak.join(',') || 'none'}; ${errOf(r).slice(0, 200)}`, r.correlationId);
}]]));
T('AM-SPL-NEG-02', negSplit({ ADT: 2 }, (bk) => [['Split_EmptyIds', 'passengerIds [] rejected 400', (b) => S1(b, [SP('ADT', 1, [])]), (ev, r) => noSplit(ev, 'passengerIds [] rejected 400', r, [400])]]));
T('AM-SPL-NEG-03', negSplit({ ADT: 3 }, (bk) => [['Split_DuplicateIds', 'the same id twice rejected', (b) => S1(b, [SP('ADT', 2, [A(b, 1), A(b, 1)])])]]));
T('AM-SPL-NEG-04', negSplit({ ADT: 3 }, (bk) => [
  ['Split_Count2_OneId', '', (b) => S1(b, [SP('ADT', 2, [A(b, 2)])]), (ev, r) => noSplit(ev, 'count 2 with one id rejected 400 (count must equal the number of ids)', r, [400])],
  ['Split_Count1_TwoIds', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1), A(b, 2)])]), (ev, r) => noSplit(ev, 'count 1 with two ids rejected 400', r, [400])]]));
T('AM-SPL-NEG-05', negSplit({ ADT: 2, CHD: 1 }, (bk) => [['Split_CHD_with_ADT_Id', 'an ADT id listed as CHD rejected', (b) => S1(b, [SP('CHD', 1, [A(b, 1)])])]]));
T('AM-SPL-NEG-06', negSplit({ ADT: 2 }, (bk) => [['Split_EmptyStringId', 'empty-string id rejected', (b) => S1(b, [SP('ADT', 1, [''])])], ['Split_BlankId', 'blank id rejected', (b) => S1(b, [SP('ADT', 1, ['   '])])]]));
T('AM-SPL-NEG-07', negSplit({ ADT: 2 }, (bk) => [['Split_LowerCaseId', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1).toLowerCase()])]), (ev, r, b) => ev.ok('lower-case id: 4xx, or 200 moving exactly that passenger; no 5xx', r.status < 500 && (rejected(r) || (r.status === 200 && J(paxOf(r.res).map(p => p.id)) === J([A(b, 1)]))), `${t(r)}${r.res?.pnr ? ' new PNR ' + r.res.pnr + ' ' + J(paxOf(r.res).map(p => p.id)) : ''}`, r.correlationId)]]));
T('AM-SPL-NEG-08', negSplit({ ADT: 2 }, (bk) => [
  ['Split_NoSplitPassengers', '', (b) => L.call('POST', 'api/v2/FlightBooking/Split', { supplier: L.SUPPLIER, credentialsSelector: b.sel, ...L.idOf(b), surName: b.surName }), (ev, r) => noSplit(ev, 'splitPassengers missing rejected 400', r, [400])],
  ['Split_EmptySplitPassengers', '', (b) => S1(b, []), (ev, r) => noSplit(ev, 'splitPassengers [] rejected 400', r, [400])]]));
T('AM-SPL-NEG-09', negSplit({ ADT: 2, INF: 1 }, (bk) => [['Split_InfantOnly', 'an infant alone rejected', (b) => S1(b, [SP('INF', 1, [infOf(b).id])])]]));
T('AM-SPL-NEG-10', negSplit({ ADT: 2 }, (bk) => [['Split_AllPassengers', 'every passenger listed rejected (one must stay)', (b) => S1(b, [SP('ADT', 2, ofType(b, 'ADT'))])]]));
T('AM-SPL-NEG-11', negSplit({ ADT: 2, CHD: 1 }, (bk) => [['Split_ChildOnly', 'a child alone rejected (unaccompanied minor)', (b) => S1(b, [SP('CHD', 1, ofType(b, 'CHD'))])]]));
T('AM-SPL-NEG-12', negSplit({ ADT: 2, CHD: 1 }, (bk) => [['Split_BothAdults_ChildLeftAlone', 'both adults moved, child left alone on the parent: rejected', (b) => S1(b, [SP('ADT', 2, ofType(b, 'ADT'))])]]));
T('AM-SPL-NEG-13', async (ev) => {
  const a = await book(ev, { label: 'A_' }); if (!a.bk) return ['BLOCKED', a.blocked];
  const b = await book(ev, { label: 'B_', pax: { ADT: 3 } }); if (!b.bk) return ['BLOCKED', b.blocked];
  const foreign = b.bk.paxList.map(p => p.id).find(id => !a.bk.paxList.some(p => p.id === id)); ev.note(`A ${J(a.bk.paxList.map(p => p.id))}; B ${J(b.bk.paxList.map(p => p.id))}; foreign ${foreign}`);
  if (!foreign) return ['BLOCKED', 'no id of B absent on A'];
  const sp = ev.save(await SPLIT(a.bk, [SP('ADT', 1, [foreign])]), 'Split_A_with_B_Id'); if (sp.status === 200 && sp.res?.pnr) child(ev, a.bk, sp);
  noSplit(ev, 'id of another booking rejected', sp);
  return [null, t(sp)];
});
T('AM-SPL-NEG-14', negSplit({ ADT: 2, INF: 1 }, (bk) => [['Split_NoBookingToken', '', (b) => S1(b, [SP('ADT', 1, [freeAdult(b)])], { bookingToken: null }), (ev, r) => noSplit(ev, 'Split without bookingToken rejected 400', r, [400])]]));
T('AM-SPL-NEG-15', async (ev) => {
  const a = await book(ev, { label: 'A_' }); if (!a.bk) return ['BLOCKED', a.blocked];
  const b = await book(ev, { label: 'B_' }); if (!b.bk) return ['BLOCKED', b.blocked];
  const sp = ev.save(await SPLIT(a.bk, [SP('ADT', 1, [A(a.bk, 1)])], { bookingToken: b.bk.bookingToken }), 'Split_A_with_TokenB'); if (sp.status === 200 && sp.res?.pnr) { const k = child(ev, a.bk, sp); k.paxList = paxOf(sp.res); ev.note(`NEW PNR ${k.pnr} with ${J(paxOf(sp.res).map(p => p.id))} names ${J(paxOf(sp.res).map(p => p.name))}`); }
  noSplit(ev, 'Split of A with B\'s bookingToken rejected', sp);
  const ra = await RT(ev, a.bk, 'A_Retrieve_After'), rb = await RT(ev, b.bk, 'B_Retrieve_After');
  ev.ok('neither booking lost a passenger', paxOf(ra.res).length === 2 && paxOf(rb.res).length === 2, `A ${J(paxOf(ra.res).map(p => p.id))} B ${J(paxOf(rb.res).map(p => p.id))}`, rb.correlationId);
  return [null, t(sp)];
});
T('AM-SPL-NEG-16', negSplit({ ADT: 2 }, (bk) => {
  const sp_ = 'PAX<script>alert(1)</script>', lg = 'A'.repeat(300);
  const chk = (val) => (ev, r) => { noSplit(ev, 'special/long id rejected, no 5xx', r); ev.ok('the sent id is not echoed back', !JSON.stringify(r.res ?? '').includes(val), `reflected: ${JSON.stringify(r.res ?? '').includes(val)}`, r.correlationId); };
  return [['Split_SpecialCharId', '', (b) => S1(b, [SP('ADT', 1, [sp_])]), chk(sp_)], ['Split_LongId', '', (b) => S1(b, [SP('ADT', 1, [lg])]), chk(lg)]];
}));
T('AM-SPL-NEG-17', negSplit({ ADT: 3 }, (bk) => [['Split_ValidPlusUnknown', 'valid + unknown id rejected, nothing moves', (b) => S1(b, [SP('ADT', 2, [A(b, 1), 'PAX99'])])]]));
T('AM-SPL-NEG-18', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { v } = await voidIn(ev, bk); if (v.status !== 200) return ['BLOCKED', `Void ${t(v)}`];
  const sp = ev.save(await SPLIT(bk, [SP('ADT', 1, [A(bk, 1)])]), 'Split_AfterVoid'); if (sp.status === 200 && sp.res?.pnr) child(ev, bk, sp);
  noSplit(ev, 'Split of a voided booking rejected', sp); return [null, t(sp)];
});
T('AM-SPL-NEG-19', negSplit({ ADT: 2 }, (bk) => [['Split_SelectorUAE', 'Split under selector UAE rejected', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { credentialsSelector: 'UAE' })]]));
T('AM-SPL-NEG-20', negSplit({ ADT: 2 }, (bk) => [['Split_NoApiKey', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], {}, { key: 'omit' }), (ev, r) => noSplit(ev, 'Split without x-api-key: 401', r, [401])]]));
T('AM-SPL-NEG-21', negSplit({ ADT: 2 }, (bk) => [
  ['Split_SelectorXXX', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { credentialsSelector: 'XXX' }), (ev, r) => noSplit(ev, 'selector XXX: 400', r, [400])],
  ['Split_NoSelector', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { credentialsSelector: undefined }), (ev, r) => noSplit(ev, 'missing selector: 400', r, [400])]]));
T('AM-SPL-NEG-22', negSplit({ ADT: 2 }, (bk) => [['Split_NoClientId', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], {}, { clientId: null }), (ev, r) => noSplit(ev, 'Split without Client-Id rejected (400/401), never a 5xx', r, [400, 401])]]));
T('AM-SPL-NEG-23', negSplit({ ADT: 2 }, (bk) => [['Split_SupplierGulfAir', 'AmadeusNDC PNR with supplier GulfAir rejected', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { supplier: 'GulfAir' })]]));
T('AM-SPL-NEG-24', negSplit({ ADT: 2 }, (bk) => [['Split_UnknownPnr', 'unknown PNR rejected', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { pnr: 'ZZZZZZ', gdsPNR: 'ZZZZZZ' })], ['Split_TenCharPnr', '', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])], { pnr: 'ABCDEFGHIJ' }), (ev, r) => noSplit(ev, '10-character PNR rejected 400 (maxLength 9)', r, [400])]]));
T('AM-SPL-NEG-25', negSplit({ ADT: 2 }, (bk) => [['Split_IdsAsString', '', (b) => S1(b, [{ passengerTypeCode: 'ADT', count: 1, passengerIds: A(b, 1) }]), (ev, r) => noSplit(ev, 'passengerIds as a string rejected 400', r, [400])]]));
T('AM-SPL-NEG-26', negSplit({ ADT: 2, CHD: 1 }, (bk) => [['Split_SameIdTwoTypes', 'same id under ADT and CHD rejected', (b) => S1(b, [SP('ADT', 1, [A(b, 1)]), SP('CHD', 1, [A(b, 1)])])]]));
T('AM-SPL-NEG-27', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 3 } }); if (!bk) return ['BLOCKED', blocked];
  const s1 = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 2)])], 'Split_First'); if (!s1.kid) return ['BLOCKED', `Split ${t(s1.sp)}`];
  const s2 = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 2)])], 'Split_Repeat');
  noSplit(ev, 'repeating the same Split is rejected (no third PNR)', s2.sp);
  const r = await RT(ev, bk, 'Retrieve_Parent'); ev.ok('parent still holds the other two adults', paxOf(r.res).length === 2, J(paxOf(r.res).map(p => p.id)), r.correlationId);
  return [null, `${s1.sp.status}/${s2.sp.status}`];
});
T('AM-SPL-NEG-28', negSplit({ ADT: 1 }, (bk) => [['Split_OnlyPassenger', 'Split of the only passenger rejected', (b) => S1(b, [SP('ADT', 1, [A(b, 0)])])]]));
T('AM-SPL-NEG-29', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, crit(), [P('ADT', 1)], 'Reshop_1of2_NoSplit');
  ev.ok('Reshop for part of the booking rejected 409 (must split first)', rs.status === 409 && !nOff(rs) && !rawXml(rs), `${t(rs)}; ${nOff(rs)} offers`, rs.correlationId);
  return [null, t(rs)];
});
T('AM-SPL-NEG-30', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 3 } }); if (!bk) return ['BLOCKED', blocked];
  const s1 = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 2)])], 'Split_First'); if (!s1.kid) return ['BLOCKED', `Split ${t(s1.sp)}`];
  const a = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 2)])], 'Split_Parent_MovedId'); noSplit(ev, 'parent cannot split a passenger that already moved', a.sp);
  const b = await doSplit(ev, s1.kid, [SP('ADT', 1, [A(bk, 1)])], 'Split_NewPNR_ParentId'); noSplit(ev, 'new PNR cannot split a passenger of the parent', b.sp);
  return [null, `${a.sp.status}/${b.sp.status}`];
});
T('AM-SPL-BND-01', negSplit({ ADT: 2 }, (bk) => [
  ['Split_100Ids', '', (b) => S1(b, [SP('ADT', 9, Array.from({ length: 100 }, (_, i) => `PAX${i + 1}`))]), (ev, r) => ev.ok('100 ids rejected 400 within 60 s', r.status === 400 && r.ms < 60000 && !r.res?.pnr, `${t(r)} in ${r.ms} ms`, r.correlationId)],
  ['Split_Count0', '', (b) => S1(b, [SP('ADT', 0, [A(b, 1)])]), (ev, r) => noSplit(ev, 'count 0 rejected 400', r, [400])],
  ['Split_Count10', '', (b) => S1(b, [SP('ADT', 10, [A(b, 1)])]), (ev, r) => noSplit(ev, 'count 10 rejected 400', r, [400])]]));
T('AM-SPL-E2E-01', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const vk = await voidIn(ev, kid, 'New_');
  ev.ok('Void of the new PNR 200', vk.v.status === 200, t(vk.v), vk.v.correlationId);
  const rp = await RT(ev, bk, 'Retrieve_Parent_AfterChildVoid');
  ev.ok('parent ticket still open after the new PNR was voided', L.tickets(rp.res).length === 1 && L.tickets(rp.res).every(x => x.ticketStatus !== 'Voided'), `parent ${t(rp)} ${tk(rp.res)}`, rp.correlationId);
  const vp = await voidIn(ev, bk, 'Parent_'); ev.ok('Void of the parent 200', vp.v.status === 200, t(vp.v), vp.v.correlationId);
  return [null, `${vk.v.status}/${vp.v.status}`];
});
T('AM-SPL-E2E-02', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sp, kid } = await doSplit(ev, bk, [SP('ADT', 1, [A(bk, 1)])]); if (!kid) return ['BLOCKED', `Split ${t(sp)}`];
  const c = await reissue(ev, kid, { tag: 'New_', search: false }); if (c.failed) return ['BLOCKED', c.failed];
  const { r, v } = await voidIn(ev, kid, 'New_PostExchange_'); const vc = r.res?.voidCapability;
  ev.ok('Void after the reissue of a split PNR matches voidCapability', (/NotAllowed|None/i.test(vc || '') && v.status >= 400) || (!/NotAllowed|None/i.test(vc || '') && v.status === 200), `voidCapability ${vc}; Void ${t(v)}`, v.correlationId);
  ev.ok('Void error carries no raw supplier payload', v.status === 200 || !rawXml(v), rawXml(v) ? 'raw supplier payload in body' : 'clean', v.correlationId);
  return [null, `voidCapability ${vc}; Void ${v.status}`];
});
// ---- reissue business / pricing ----
const riCase = (opts) => async (ev) => {
  const { bk, blocked } = await book(ev, opts.book || { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const c = await reissue(ev, bk, opts.reissue?.(bk) || {}); if (opts.after && !c.failed) await opts.after(ev, bk, c);
  return [null, c.failed || `Exchange ${c.ex?.status}; payable ${amt(c.rp?.res?.selectedOffer?.modifyPrice?.totalPayable)}`];
};
T('AM-RI-01', riCase({}));
T('AM-RI-02', riCase({ reissue: () => ({ criteria: one(ORIGIN, 'RUH', D(37)) }) }));
T('AM-RI-03', riCase({ reissue: (bk) => ({ criteria: crit(30), pick: (rs, list) => list.find(o => offerKey(rs.res, o).startsWith(flights(bk.r0.res)[0]?.split(' ')[0].replace(CARRIER, '') + '@') && offerFam(o) !== bk.searchOffer.family) || list.find(o => offerFam(o) !== bk.searchOffer.family) }) }));
T('AM-RI-04', riCase({ reissue: () => ({ criteria: [...crit(37), ...one(DEST, ORIGIN, D(44))] }) }));
T('AM-RI-05', riCase({ book: { pax: { ADT: 1 }, journeys: [[ORIGIN, DEST, D(30)], [DEST, ORIGIN, D(36)]] }, reissue: () => ({ criteria: crit(37) }) }));
T('AM-RI-06', riCase({ book: { pax: { ADT: 1 }, journeys: [[ORIGIN, DEST, D(30)], [DEST, ORIGIN, D(36)]] }, reissue: () => ({ criteria: [...crit(30), ...one(DEST, ORIGIN, D(40))] }) }));
T('AM-RI-07', riCase({ after: async (ev, bk, c1) => {
  const c2 = await reissue(ev, bk, { tag: 'Second_', criteria: crit(40), search: false });
  if (!c2.failed) ev.ok('second reissue priced against the first reissue\'s fare', eq(amt(c2.offer?.modifyPrice?.baseDifference), amt(c2.offer?.priceDetails?.totalBaseAmount) - amt(PD(c1.after.res)?.totalBaseAmount)) || amt(c2.offer?.priceDetails?.totalBaseAmount) < amt(PD(c1.after.res)?.totalBaseAmount), `second new base ${amt(c2.offer?.priceDetails?.totalBaseAmount)} - first reissued base ${amt(PD(c1.after.res)?.totalBaseAmount)}; reported ${amt(c2.offer?.modifyPrice?.baseDifference)}`, c2.rs?.correlationId);
} }));
T('AM-RI-08', riCase({ book: { pax: { ADT: 2, CHD: 1, INF: 1 } } }));
T('AM-RI-09', riCase({ book: { pax: { ADT: 1 }, pick: (list) => [...list].sort((a, b) => amt(b.priceDetails.totalAmount) - amt(a.priceDetails.totalAmount))[0] }, reissue: () => ({ pick: (rs, list) => [...list].sort((a, b) => amt(a.priceDetails.totalAmount) - amt(b.priceDetails.totalAmount))[0] }), after: async (ev, bk, c) => {
  const mp = c.rp.res?.selectedOffer?.modifyPrice; ev.note(`booked ${bk.searchOffer.family} ${bk.searchOffer.total}; reissued to ${offerFam(c.offer)} ${amt(c.offer.priceDetails?.totalAmount)}; ${mpS(mp)}`);
  ev.ok('cheaper fare: totalPayable = penalty only (difference not charged, never negative)', amt(mp?.totalPayable) >= 0 && (amt(c.offer.priceDetails?.totalAmount) >= bk.searchOffer.total || eq(amt(mp?.totalPayable), amt(mp?.penalty))), mpS(mp), c.rp.correlationId);
} }));
T('AM-RI-10', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, crit(30), L.paxArray(bk.pax), 'Reshop_SameDate'); if (rs.status !== 200) return [null, `Reshop ${t(rs)}`];
  const key = offerKey(bk.r0.res, { offerJourneys: Object.keys(bk.r0.res.journeys || {}) }) || '';
  const same = rs.res.offers.find(o => smOnly(rs.res, o) && flights(bk.r0.res).some(f => f.includes(String(segsOf(rs.res, o)[0]?.marketingFlightNumber).replace(/^0+/, '') + ' ')) && offerFam(o) === offerFam(bk.r0.res.selectedOffer)); // Retrieve family key (Search keys priceClasses by fare basis, Retrieve/Reshop by family)
  ev.note(`booked ${J(flights(bk.r0.res))} family ${offerFam(bk.r0.res.selectedOffer)}; same-flight offer ${same ? itin(rs.res, same) + ' ' + pdS(same.priceDetails) + ' ' + mpS(same.modifyPrice) : 'not found'}`);
  if (!same) return ['BLOCKED', 'booked flight/family not offered'];
  mpCheck(ev, 'same-fare offer', same.modifyPrice, rs.correlationId);
  ev.ok('same flight and fare: baseDifference 0 and taxDifference 0, totalPayable = penalty', eq(amt(same.modifyPrice?.baseDifference), 0) && eq(amt(same.modifyPrice?.taxDifference), 0) && eq(amt(same.modifyPrice?.totalPayable), amt(same.modifyPrice?.penalty)), mpS(same.modifyPrice), rs.correlationId);
  const rp = await RPo(ev, rs, same, 'Reprice_SameFare'); ev.ok('Reprice of the same fare = Reshop', rp.status === 200 && sameMp(rp.res?.selectedOffer?.modifyPrice, same.modifyPrice), `${t(rp)} ${mpS(rp.res?.selectedOffer?.modifyPrice)}`, rp.correlationId);
  return [null, mpS(same.modifyPrice)];
});
T('AM-RI-11', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const pcs = bk.r0.res?.priceClasses || {}; const rules = Object.values(pcs).flatMap(p => p.rulesAndPenalties || []); const change = rules.filter(r => /CHANGE|REISSUE|REBOOK/i.test(r));
  ev.note(`booked fare rules: ${J(rules, 600)}`);
  const rs = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop'); if (rs.status !== 200 || !nOff(rs)) return [null, `Reshop ${t(rs)}`];
  const pens = [...new Set(rs.res.offers.map(o => amt(o.modifyPrice?.penalty)))]; const rsRules = Object.values(rs.res.priceClasses || {}).flatMap(p => p.rulesAndPenalties || []).filter(r => /CHANGE/i.test(r));
  ev.note(`Reshop penalties ${J(pens)} EGP; Reshop change rules ${J([...new Set(rsRules)])}`);
  ev.ok('booked fare has a change rule', change.length > 0, J(change), bk.r0.correlationId);
  ev.ok('one penalty for every offer (penalty depends on the booked fare, not on the new offer)', pens.length === 1, `penalties ${J(pens)}`, rs.correlationId);
  const usd = Number((change[0] || '').match(/(\d+(\.\d+)?)\s*USD/i)?.[1]);
  if (usd) ev.note(`change fee rule ${usd} USD vs penalty ${pens[0]} EGP -> implied ${r2(pens[0] / usd)} EGP per USD`);
  return [null, `penalty ${J(pens)}; rule ${J(change)}`];
});
T('AM-RI-12', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const a = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop_1'); const b = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop_2');
  if (!nOff(a) || !nOff(b)) return [null, `Reshop ${a.status}/${b.status}`];
  const o = a.res.offers.find(x => smOnly(a.res, x)) || a.res.offers[0]; const o2 = b.res.offers.find(x => offerKey(b.res, x) === offerKey(a.res, o) && offerFam(x) === offerFam(o));
  ev.ok('two Reshops return the same amounts for the same flight/family', o2 && sameMp(o.modifyPrice, o2.modifyPrice) && samePd(o.priceDetails, o2.priceDetails), `${mpS(o.modifyPrice)} | ${mpS(o2?.modifyPrice)}`, b.correlationId);
  const p1 = await RPo(ev, a, o, 'Reprice_1'); const p2 = await RPo(ev, a, o, 'Reprice_2');
  ev.ok('Reprice twice gives the same amounts', p1.status === 200 && p2.status === 200 && sameMp(p1.res?.selectedOffer?.modifyPrice, p2.res?.selectedOffer?.modifyPrice), `${t(p1)} ${mpS(p1.res?.selectedOffer?.modifyPrice)} | ${t(p2)} ${mpS(p2.res?.selectedOffer?.modifyPrice)}`, p2.correlationId);
  return [null, 'consistency'];
});
T('AM-RI-13', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const a = await RS(ev, bk, one(ORIGIN, DEST, D(-1)), L.paxArray(bk.pax), 'Reshop_PastDate'); ev.ok('past date rejected 400', a.status === 400 && !nOff(a), `${t(a)}; ${nOff(a)} offers`, a.correlationId);
  const b = await RS(ev, bk, one(ORIGIN, DEST, D(0)), L.paxArray(bk.pax), 'Reshop_SameDay');
  const past = (b.res?.offers || []).filter(o => segsOf(b.res, o).some(s => Date.parse(s.departureDateTime + 'Z') < Date.now() + 2 * 3600e3));
  ev.ok('same day: 4xx, or only flights departing later than now', rejected(b) || (b.status === 200 && !past.length), `${t(b)}; ${nOff(b)} offers; departed/too-close ${past.length}`, b.correlationId);
  return [null, `${a.status}/${b.status}`];
});

T('AM-SPL-NEG-31', negSplit({ ADT: 2, CHD: 1 }, (bk) => [
  ['Split_FirstAdult', '', (b) => S1(b, [SP('ADT', 1, [A(b, 0)])]), (ev, r) => ev.ok('first adult split allowed (the other adult stays with the child): 200 with a new PNR', r.status === 200 && !!r.res?.pnr, t(r), r.correlationId)],
  ['Split_SecondAdult_ChildLeftAlone', 'second adult split rejected: the child would be left alone on the parent', (b) => S1(b, [SP('ADT', 1, [A(b, 1)])])]]));

// ---------- runner ----------
async function run(id) {
  const c = CASES[id]; if (!c) { console.log('unknown case', id); return; }
  const ev = new Ev(c); let v = 'ERROR', s = '';
  try { const [verdict, summary] = await c.fn(ev); s = summary; v = verdict || (ev.checks.some(k => k.verdict === 'FAIL') ? 'FAIL' : ev.checks.some(k => k.verdict === 'BLOCKED') ? 'BLOCKED' : ev.checks.length && ev.checks.every(k => k.verdict === 'N/A') ? 'N/A' : ev.checks.length ? 'PASS' : 'INFO'); }
  catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); v = 'ERROR'; s = 'harness error'; }
  try { await cleanup(ev); } catch (e) { ev.note('CLEANUP ERROR ' + String(e).slice(0, 200)); }
  ev.finish(v, s);
}
if (WHICH === 'list') { for (const c of Object.values(CASES)) console.log(c.id, '|', c.area, '|', c.type, '|', c.title); }
else for (const id of (WHICH === 'all' ? Object.keys(CASES) : WHICH.split(','))) await run(id.trim());
