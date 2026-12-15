// EgyptAir (MS) Split exploration + CSV test-case runner on the ne-5 Container App (2026-12-15).
// Split in the V2 API = a Reissue Reshop/Reprice/Exchange for a subset of the booking's passengers (passengers[].paxIds),
// advertised by Retrieve.isSplitPnrSupported and Eligibility.isSplitSupported.
// Each case = its own evidence folder <ROOT>/<caseId>/ (NN_<Step>_req_res.json, _chain.md, _result.json) and, when it needs a booking,
// its own fresh PNR (Search -> FareConfirm -> AddPassengerDetails -> Book|Hold -> Retrieve), voided / hold-cancelled at the end of the case.
// Raw staging payloads; only credentials are redacted (lib.mask).
// usage: . env.sh; NDC_BASE=<ne-5> NDC_SUPPLIER=EgyptAir NDC_SELECTOR=EGY MS_WORKER=<n> node split_ne5.mjs <list|caseId,...|all> [evidenceRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2] || 'list';
const ROOT = path.resolve(process.argv[3] || '../../../retests/egyptair_split_ne5_2026-12-15');
const W = process.env.MS_WORKER || '0';
fs.mkdirSync(ROOT, { recursive: true });
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', `ms_split_ne5_state_w${W}.json`);
process.env.NDC_LOG ||= path.join(ROOT, `_calls_w${W}.jsonl`);
const L = await import('../lib.mjs');
const st = L.loadState(); st.bookings ||= {};
const SEL = L.SELECTOR;
const J = (o, n = 300) => { const s = typeof o === 'string' ? o : JSON.stringify(o); return (s ?? '').slice(0, n); };
const ORIGIN = process.env.MS_O || 'CAI', DEST = process.env.MS_D || 'DXB';

// ---------- helpers ----------
const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);
const tkMap = (res) => Object.fromEntries(Object.entries(res?.tickets || {}).map(([k, t]) => [k, `${t.ticketNumber}(${t.ticketStatus})`]));
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const errOf = (r) => { const b = r?.res || {}; if (typeof b !== 'object') return String(b).slice(0, 200); return [b.errorCode ?? b.ErrorCode, b.errorMessage ?? b.ErrorMessage, ...(b.context || b.Context || []).map(c => `${c.name ?? c.Name}: ${c.value ?? c.Value}`), ...(b.errors ? [JSON.stringify(b.errors)] : []), b.title].filter(Boolean).join(' | ').slice(0, 400); };
const t = (r) => r ? `HTTP ${r.status}${r.status >= 400 ? ' ' + errOf(r) : ''}` : 'not sent';
const rawXml = (r) => /<\?xml|soap:|Envelope|OriginalSupplierRe/i.test(JSON.stringify(r?.res ?? '').slice(0, 400000));
const rejected = (r) => r.status >= 400 && r.status < 500;
const paxOf = (res) => Object.entries(res?.passengersList || res?.passengers || {}).map(([id, p]) => ({ id, type: p.passengerTypeCode, parent: p.parentPaxRefId ?? null, name: `${p.name?.first ?? ''} ${p.name?.last ?? ''}`.trim() }));
const breakdown = (o) => (o?.passengerFareBreakdown || []).map(p => `${p.passengerTypeCode}x${p.passengerQuantity ?? p.quantity ?? '?'}${p.passengerRefIds ? '[' + p.passengerRefIds.join(',') + ']' : ''}`).join(',');
const D = (n) => L.dplus(n);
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
async function book(ev, { pax = { ADT: 2 }, journeys = [[ORIGIN, DEST, D(30)]], label = '', mode = 'Book', sel = SEL } = {}) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await L.search({ credentialsSelector: sel, searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), `${label}Search`);
  if (s.status !== 200 || !s.res?.offers?.length) return { blocked: `${label}Search ${t(s)}` };
  const ms = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'MS') && (mode !== 'Hold' || o.canBeHeld !== false));
  const direct = ms.filter(o => segsOf(s.res, o).length === journeys.length);
  const offer = direct[0] || ms[0] || s.res.offers[0];
  ev.note(`${label}offer ${nm(offer.priceDetails?.totalAmount)} canBeHeld ${offer.canBeHeld}: ${itin(s.res, offer)}`);
  const fc = ev.save(await L.fareConfirm({ credentialsSelector: sel, responseId: s.res.responseId, selectedOfferId: offer.offerId }), `${label}FareConfirm`); if (fc.status !== 200) return { blocked: `${label}FareConfirm ${t(fc)}` };
  const pp = L.buildPax(pax, pax.INF ? 'QA' : 'Automation'); // supplier: adult + infant with the same surname must stay <= 57 chars
  if (pax.INF) for (const p of Object.values(pp.passengersList)) if (p.passengerTypeCode === 'INF') { p.name.first = 'Jo'; if (p.travelDocument?.name) p.travelDocument.name.first = 'Jo'; }
  const ap = ev.save(await L.addPax({ credentialsSelector: sel, responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), `${label}AddPassengerDetails`); if (ap.status !== 200) return { blocked: `${label}AddPassengerDetails ${t(ap)}` };
  const body = { credentialsSelector: sel, responseId: ap.res.responseId, selectedOfferId: ap.res.offerId };
  const b = ev.save(mode === 'Hold' ? await L.hold(body) : await L.book({ ...body, selectedBundles: null }), `${label}${mode}`);
  if (b.status !== 200 || !b.res?.pnr) return { blocked: `${label}${mode} ${t(b)}`, call: b };
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr ?? '', bookingToken: b.res.bookingToken, surName: pp.surName, pax, journeys, mode, sel, case: ev.id, createdAt: new Date().toISOString(), voided: false, exchanged: false };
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
  const c = { pnr: ex.res.pnr, gdsPNR: ex.res.gdsPNR ?? '', bookingToken: ex.res.bookingToken, surName: parent.surName, pax: null, mode: 'Book', sel: parent.sel, case: ev.id, createdAt: new Date().toISOString(), voided: false, exchanged: true, splitFrom: parent.pnr };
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

// ---------- CSV test cases (metadata in split_cases.mjs) ----------
const META = (await import('./split_cases.mjs')).byId;
const T = (id, fn) => { const m = META[id]; if (!m) throw new Error('no CSV row for ' + id); tc(id, m.area, m.type, m.title, fn); };
const typesOf = (o) => (o?.passengerFareBreakdown || []).flatMap(p => Array(p.passengerQuantity ?? p.quantity ?? 1).fill(p.passengerTypeCode)).sort();
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const nOff = (r) => r?.res?.offers?.length ?? 0;
const noOffers = (r) => rejected(r) && !nOff(r);
// advertised split capability of a booking (Retrieve.isSplitPnrSupported, Eligibility.isSplitSupported)
async function cap(ev, bk) {
  const el = await EL(ev, bk); const sup = el.res?.isSplitSupported === true || bk.r0.res?.isSplitPnrSupported === true;
  ev.cap = { sup, retrieve: bk.r0.res?.isSplitPnrSupported, eligibility: el.res?.isSplitSupported, isChangeable: el.res?.isChangeable };
  ev.note(`advertised split capability: Retrieve.isSplitPnrSupported=${J(ev.cap.retrieve)}, Eligibility.isSplitSupported=${J(ev.cap.eligibility)} (isChangeable ${J(ev.cap.isChangeable)}) -> graded as ${sup ? 'split-capable' : 'NO split support'}`);
  return { el, sup };
}
// partial selection on Reshop: split-capable -> 200 priced for exactly the selected party; no split support -> 409, no offers
function gradePartial(ev, rs, want, sup, label = 'partial paxIds selection') {
  const got = typesOf(rs.res?.offers?.[0]);
  if (sup) return ev.ok(`${label}: Reshop priced for the selected passengers only (${want.join('+')})`, rs.status === 200 && nOff(rs) > 0 && same(got, want), `${t(rs)}; ${nOff(rs)} offers; offers[0] priced for ${got.join('+') || '-'}`, rs.correlationId);
  return ev.ok(`${label}: rejected with 409 because the booking advertises no split support (79699)`, rs.status === 409 && !nOff(rs), `${t(rs)}; ${nOff(rs)} offers; offers[0] priced for ${got.join('+') || '-'} (requested ${want.join('+')})`, rs.correlationId);
}
// whenever a partial selection IS priced, the quote must cover the selected passengers only (any supplier)
function gradeQuote(ev, rp, want, label = 'Reprice') {
  const so = rp.res?.selectedOffer; const got = typesOf(so); const mp = so?.modifyPrice || rp.res?.modifyPrice; const mpT = typesOf(mp);
  return ev.ok(`${label}: quote (selectedOffer and modifyPrice) covers only the selected passengers (${want.join('+')})`, rp.status === 200 && same(got, want) && (!mpT.length || same(mpT, want)),
    `${t(rp)}; selectedOffer priced for ${got.join('+') || '-'}; modifyPrice breakdown ${mpT.join('+') || '-'}; penalty ${nm(mp?.penalty)}; totalPayable ${nm(mp?.totalPayable)}`, rp.correlationId);
}
const rejNo = (ev, name, r, ok400 = true) => ev.ok(name, (ok400 ? noOffers(r) : r.status === 409 && !nOff(r)) && !rawXml(r), `${t(r)}; ${nOff(r)} offers${nOff(r) ? '; offers[0] priced for ' + typesOf(r.res.offers[0]).join('+') : ''}${rawXml(r) ? '; raw supplier payload in body' : ''}`, r.correlationId);
async function voidIn(ev, bk, tag = '') {
  const r = await RT(ev, bk, `${tag}Retrieve_BeforeVoid`); const open = L.tickets(r.res).filter(x => x.ticketStatus !== 'Voided');
  const v = ev.save(await L.voidTickets({ ...ids(bk), surName: bk.surName, voidTickets: open.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) }), `${tag}Void`);
  const r2 = await RT(ev, bk, `${tag}Retrieve_AfterVoid`);
  if (v.status === 200) bk.voided = true; L.saveState(st); return { r, v, r2 };
}
const crit = () => one(ORIGIN, DEST, D(37));
const A = (bk, i) => ofType(bk, 'ADT')[i];
const infOf = (bk) => bk.paxList.find(p => p.type === 'INF');

T('MS-SPL-CAP-01', async (ev) => {
  const s = ev.save(await L.search({ searchCriteria: one(ORIGIN, DEST, D(30)), passengers: L.paxArray({ ADT: 2, CHD: 1, INF: 1 }), applyUpselling: false, isDebug: false }), 'Search_2ADT_1CHD_1INF');
  const ms = (s.res?.offers || []).filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'MS'));
  ev.ok('Search 200 with at least one MS offer', s.status === 200 && ms.length > 0, `${t(s)}; ${nOff(s)} offers, ${ms.length} MS`, s.correlationId);
  // Search passengerFareBreakdown has one entry per passenger TYPE (no quantity), unlike Reshop (one entry per passenger)
  ev.ok('offer passengerFareBreakdown covers ADT, CHD and INF', same([...new Set(typesOf(ms[0]))], ['ADT', 'CHD', 'INF']), `offers[0] breakdown types ${typesOf(ms[0]).join('+')} (one entry per type)`, s.correlationId);
  return [null, `${nOff(s)} offers`];
});
T('MS-SPL-CAP-02', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  ev.ok('Retrieve.isSplitPnrSupported is a boolean', typeof bk.r0.res?.isSplitPnrSupported === 'boolean', `isSplitPnrSupported ${J(bk.r0.res?.isSplitPnrSupported)}`, bk.r0.correlationId);
  ev.ok('every passenger has a ticket', L.tickets(bk.r0.res).length === bk.paxList.length, `${bk.paxList.length} passengers, tickets ${J(tkMap(bk.r0.res))}`, bk.r0.correlationId);
  return [null, `isSplitPnrSupported ${J(bk.r0.res?.isSplitPnrSupported)}`];
});
T('MS-SPL-CAP-03', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { el } = await cap(ev, bk);
  ev.ok('Eligibility 200 with isChangeable = true', el.status === 200 && el.res?.isChangeable === true, `${t(el)} ${J(el.res)}`, el.correlationId);
  ev.ok('Eligibility returns isSplitSupported as a boolean (79655/79656)', typeof el.res?.isSplitSupported === 'boolean', `body ${J(el.res)}`, el.correlationId);
  ev.ok('Eligibility.isSplitSupported equals Retrieve.isSplitPnrSupported', el.res?.isSplitSupported === bk.r0.res?.isSplitPnrSupported, `Eligibility ${J(el.res?.isSplitSupported)} vs Retrieve ${J(bk.r0.res?.isSplitPnrSupported)}`, el.correlationId);
  return [null, `Eligibility ${J(el.res)}`];
});
T('MS-SPL-CAP-04', async (ev) => {
  const { bk, blocked } = await book(ev, { mode: 'Hold' }); if (!bk) return ['BLOCKED', blocked];
  const el = await EL(ev, bk);
  ev.ok('held booking: Eligibility isChangeable = false (or rejected)', (el.status === 200 && el.res?.isChangeable === false) || rejected(el), `${t(el)} ${J(el.res)}`, el.correlationId);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split_OnHold');
  rejNo(ev, 'split Reshop on a held booking rejected (4xx, no offers)', rs);
  const c = ev.save(await L.cancelAfterHold({ ...ids(bk), surName: bk.surName }), 'CancelAfterHold'); if (c.status === 200) bk.voided = true; L.saveState(st);
  ev.ok('CancelAfterHold 200', c.status === 200, t(c), c.correlationId);
  const r2 = await RT(ev, bk, 'Retrieve_AfterCancel'); ev.note(`Retrieve after CancelAfterHold: ${t(r2)} ${r2.status === 200 ? r2.res?.bookingStatus : ''}`);
  return [null, `Eligibility ${t(el)}; split ${rs.status}; cancel ${c.status}`];
});
T('MS-SPL-POS-01', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sup } = await cap(ev, bk);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split_1of2'); gradePartial(ev, rs, ['ADT'], sup);
  return [null, `split Reshop ${t(rs)}, ${nOff(rs)} offers priced for ${typesOf(rs.res?.offers?.[0]).join('+') || '-'}`];
});
const splitQuote = (pax, pick, want, tag) => async (ev) => {
  const { bk, blocked } = await book(ev, { pax }); if (!bk) return ['BLOCKED', blocked];
  const { sup } = await cap(ev, bk);
  const rs = await RS(ev, bk, crit(), pick(bk), `Reshop_${tag}`); gradePartial(ev, rs, want, sup);
  let rp = null; if (rs.status === 200 && nOff(rs)) { rp = await RP(ev, rs, `Reprice_${tag}`); gradeQuote(ev, rp, want); }
  return [null, `Reshop ${rs.status} (${typesOf(rs.res?.offers?.[0]).join('+') || '-'}); Reprice ${rp ? rp.status : '-'}`];
};
T('MS-SPL-POS-02', splitQuote({ ADT: 3 }, (bk) => [P('ADT', 1, [A(bk, 2)])], ['ADT'], 'Split_1of3'));
T('MS-SPL-POS-03', splitQuote({ ADT: 3 }, (bk) => [P('ADT', 2, [A(bk, 1), A(bk, 2)])], ['ADT', 'ADT'], 'Split_2of3'));
T('MS-SPL-POS-04', splitQuote({ ADT: 2, INF: 1 }, (bk) => [P('ADT', 1, [infOf(bk).parent]), P('INF', 1, [infOf(bk).id])], ['ADT', 'INF'], 'Split_AdultWithInfant'));
T('MS-SPL-POS-05', splitQuote({ ADT: 2, CHD: 1 }, (bk) => [P('ADT', 1, [A(bk, 1)]), P('CHD', 1, ofType(bk, 'CHD'))], ['ADT', 'CHD'], 'Split_AdultWithChild'));
T('MS-SPL-POS-06', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sup } = await cap(ev, bk); const stay = A(bk, 0), move = A(bk, 1); const before = tkMap(bk.r0.res);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [move])], 'Reshop_Split_1of2'); gradePartial(ev, rs, ['ADT'], sup);
  if (rs.status !== 200 || !nOff(rs)) return [null, `split Reshop ${t(rs)}: chain stops here`];
  const rp = await RP(ev, rs, 'Reprice_Split'); gradeQuote(ev, rp, ['ADT']); if (rp.status !== 200) return [null, `Reprice ${t(rp)}`];
  const ex = await EX(ev, bk, rp, 'Exchange_Split');
  const newPnr = ex.status === 200 && ex.res?.pnr && ex.res.pnr !== bk.pnr;
  if (sup) ev.ok('split Exchange returns the new PNR in pnr and the parent in originalPnr (79686)', ex.status === 200 && newPnr && ex.res.originalPnr === bk.pnr, `${t(ex)}; pnr ${ex.res?.pnr}; originalPnr ${J(ex.res?.originalPnr)}`, ex.correlationId);
  else ev.ok('partial selection not exchanged (no split support: nothing may be reissued)', ex.status >= 400, `${t(ex)}; pnr ${ex.res?.pnr}; originalPnr ${J(ex.res?.originalPnr)}`, ex.correlationId);
  const amtRp = rp.res?.selectedOffer?.modifyPrice?.totalPayable?.amount, amtEx = ex.res?.selectedOffer?.modifyPrice?.totalPayable?.amount ?? ex.res?.modifyPrice?.totalPayable?.amount ?? ex.res?.priceDetails?.totalAmount?.amount;
  if (ex.status === 200) ev.note(`Exchange amount vs Reprice: Reprice totalPayable ${amtRp}; Exchange ${J(ex.res?.selectedOffer?.modifyPrice ?? ex.res?.modifyPrice ?? ex.res?.priceDetails, 300)}`);
  const kid = newPnr ? child(ev, bk, ex) : null;
  const rpar = await RT(ev, bk, 'Retrieve_ParentPNR'); const after = tkMap(rpar.res);
  ev.ok(`passenger NOT selected (${stay}) keeps the original ticket on the parent PNR (79689)`, rpar.status === 200 && after[stay] === before[stay], `before ${before[stay]} / after ${after[stay] ?? 'absent'}; parent passengers ${J(paxOf(rpar.res).map(p => p.id))}`, rpar.correlationId);
  if (kid) { const rk = await RT(ev, kid, 'Retrieve_NewPNR'); const kp = paxOf(rk.res).map(p => p.id); ev.ok('new PNR holds only the moved passenger (79688)', rk.status === 200 && kp.length === 1, `${t(rk)}; passengers ${J(kp)}; tickets ${J(tkMap(rk.res))}`, rk.correlationId); }
  else if (ex.status === 200) ev.ok(`selected passenger (${move}) moved to a new PNR`, false, `Exchange 200 returned pnr ${ex.res?.pnr} (= parent) originalPnr ${J(ex.res?.originalPnr)}; parent tickets before ${J(before)} after ${J(after)}`, ex.correlationId);
  if (ex.status === 200) { const ex2 = ev.save(await L.exchange({ credentialsSelector: SEL, responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer?.offerId }), 'Exchange_Repeat'); ev.ok('repeating the same Exchange is rejected (79692)', ex2.status >= 400, t(ex2), ex2.correlationId); if (ex2.status === 200) ev.note(`repeat Exchange 200: tickets ${J(tkMap(ex2.res))}`); }
  return [null, `Exchange ${t(ex)}; parent tickets before ${J(before)} after ${J(after)}`];
});
T('MS-SPL-POS-07', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  await cap(ev, bk);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split');
  if (rs.status === 200 && nOff(rs)) { const rp = await RP(ev, rs, 'Reprice_Split'); ev.ok('split Reprice returns no PNR (79682)', !rp.res?.pnr, `${t(rp)}; pnr ${J(rp.res?.pnr)}`, rp.correlationId); }
  const r2 = await RT(ev, bk, 'Retrieve_AfterAbandon');
  const snap = (r) => J({ pax: paxOf(r.res).map(p => p.id).sort(), tk: tkMap(r.res), seg: Object.values(r.res?.flightSegments || {}).map(s => `${s.marketingFlightNumber}@${s.departureDateTime}`), st: r.res?.bookingStatus }, 2000);
  ev.ok('abandoned split changes nothing on the PNR (passengers, tickets, segments, status)', r2.status === 200 && snap(r2) === snap(bk.r0), `before ${snap(bk.r0)} | after ${snap(r2)}`, r2.correlationId);
  return [null, `split Reshop ${rs.status}`];
});
T('MS-SPL-POS-08', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { sup } = await cap(ev, bk);
  const rsF = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop_WholeBooking'); if (rsF.status !== 200 || !nOff(rsF)) return ['BLOCKED', `whole-booking Reshop ${t(rsF)}`];
  const rpF = await RP(ev, rsF, 'Reprice_WholeBooking'); const mpF = rpF.res?.selectedOffer?.modifyPrice;
  ev.note(`whole booking: penalty ${nm(mpF?.penalty)}, taxDifference ${nm(mpF?.taxDifference)}, baseDifference ${nm(mpF?.baseDifference)}, totalPayable ${nm(mpF?.totalPayable)}`);
  const rsS = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split'); gradePartial(ev, rsS, ['ADT'], sup);
  if (rsS.status === 200 && nOff(rsS)) {
    const rpS = await RP(ev, rsS, 'Reprice_Split'); const mpS = rpS.res?.selectedOffer?.modifyPrice;
    ev.ok('split penalty = whole-booking penalty / 2 (one of two adults)', L.eq2(L.amt(mpS?.penalty), L.amt(mpF?.penalty) / 2), `split penalty ${nm(mpS?.penalty)} vs whole ${nm(mpF?.penalty)}`, rpS.correlationId);
    ev.ok('split tax/base differences cover one passenger (= whole / 2)', L.eq2(L.amt(mpS?.taxDifference), L.amt(mpF?.taxDifference) / 2) && L.eq2(L.amt(mpS?.baseDifference), L.amt(mpF?.baseDifference) / 2), `split tax ${nm(mpS?.taxDifference)} base ${nm(mpS?.baseDifference)} vs whole tax ${nm(mpF?.taxDifference)} base ${nm(mpF?.baseDifference)}`, rpS.correlationId);
  }
  return [null, `whole penalty ${nm(mpF?.penalty)}; split Reshop ${rsS.status}`];
});
const wholeExchange = (paxIdsAll) => async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  await cap(ev, bk); const before = tkMap(bk.r0.res);
  const pax = paxIdsAll ? [P('ADT', 2, ofType(bk, 'ADT'))] : L.paxArray(bk.pax);
  const rs = await RS(ev, bk, crit(), pax, paxIdsAll ? 'Reshop_AllPaxIds' : 'Reshop_NoPaxIds');
  ev.ok('Reshop 200 priced for both adults', rs.status === 200 && nOff(rs) > 0 && same(typesOf(rs.res.offers[0]), ['ADT', 'ADT']), `${t(rs)}; ${nOff(rs)} offers; ${typesOf(rs.res?.offers?.[0]).join('+')}`, rs.correlationId);
  if (rs.status !== 200 || !nOff(rs)) return [null, `Reshop ${t(rs)}`];
  const rp = await RP(ev, rs); if (rp.status !== 200) { ev.ok('Reprice 200', false, t(rp), rp.correlationId); return [null, `Reprice ${t(rp)}`]; }
  const ex = await EX(ev, bk, rp);
  ev.ok('Exchange 200 on the same PNR with originalPnr null (79700/79713)', ex.status === 200 && (!ex.res?.pnr || ex.res.pnr === bk.pnr) && ex.res?.originalPnr == null, `${t(ex)}; pnr ${ex.res?.pnr}; originalPnr ${J(ex.res?.originalPnr)}`, ex.correlationId);
  const r2 = await RT(ev, bk, 'Retrieve_AfterExchange'); const after = tkMap(r2.res);
  ev.ok('every passenger reissued (new ticket numbers)', r2.status === 200 && Object.keys(before).every(k => after[k] && after[k].split('(')[0] !== before[k].split('(')[0]), `before ${J(before)} after ${J(after)}`, r2.correlationId);
  ev.note(`voidCapability after Exchange: Exchange ${J(ex.res?.voidCapability)}, Retrieve ${J(r2.res?.voidCapability)}`);
  return [null, `Exchange ${t(ex)}`];
};
T('MS-SPL-POS-09', wholeExchange(true));
T('MS-SPL-POS-10', wholeExchange(false));
T('MS-SPL-POS-11', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, crit(), [P('ADT', 2, null)], 'Reshop_PaxIdsNull');
  ev.ok('paxIds null: Reshop 200 priced for both adults', rs.status === 200 && nOff(rs) > 0 && same(typesOf(rs.res.offers[0]), ['ADT', 'ADT']), `${t(rs)}; ${typesOf(rs.res?.offers?.[0]).join('+')}`, rs.correlationId);
  return [null, t(rs)];
});
T('MS-SPL-POS-12', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 1 } }); if (!bk) return ['BLOCKED', blocked];
  await cap(ev, bk);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 0)])], 'Reshop_OwnPaxId');
  ev.ok('one-passenger booking with its own paxId: Reshop 200 priced for 1 ADT', rs.status === 200 && nOff(rs) > 0 && same(typesOf(rs.res.offers[0]), ['ADT']), `${t(rs)}; ${typesOf(rs.res?.offers?.[0]).join('+')}`, rs.correlationId);
  if (rs.status === 200 && nOff(rs)) { const rp = await RP(ev, rs); ev.ok('Reprice 200 priced for 1 ADT', rp.status === 200 && same(typesOf(rp.res?.selectedOffer), ['ADT']), `${t(rp)}; ${typesOf(rp.res?.selectedOffer).join('+')}`, rp.correlationId); }
  return [null, t(rs)];
});
T('MS-SPL-POS-13', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const s = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_SplitAttempt'); ev.note(`split attempt ${t(s)}`);
  const rs = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop_WholeBooking');
  ev.ok('whole-booking Reshop 200 for 2 ADT after a split attempt', rs.status === 200 && nOff(rs) > 0 && same(typesOf(rs.res.offers[0]), ['ADT', 'ADT']), `${t(rs)}; ${typesOf(rs.res?.offers?.[0]).join('+')}`, rs.correlationId);
  if (rs.status === 200 && nOff(rs)) { const rp = await RP(ev, rs); ev.ok('whole-booking Reprice 200 for 2 ADT', rp.status === 200 && same(typesOf(rp.res?.selectedOffer), ['ADT', 'ADT']), `${t(rp)}; ${typesOf(rp.res?.selectedOffer).join('+')}`, rp.correlationId); }
  return [null, t(rs)];
});
// ---- negative: one booking, one or more bad requests, each must be rejected without offers ----
const negCase = (pax, reqs) => async (ev) => {
  const { bk, blocked } = await book(ev, { pax }); if (!bk) return ['BLOCKED', blocked];
  const out = [];
  for (const [label, name, build, check] of reqs(bk)) { const r = ev.save(await build(bk), label); (check || ((ev2, rr) => rejNo(ev2, name, rr)))(ev, r, bk); out.push(`${label} ${r.status}`); }
  return [null, out.join(', ')];
};
const rsCall = (bk, passengers, extra = {}) => L.reshop({ ...ids(bk), searchCriteria: crit(), passengers, ...extra });
T('MS-SPL-NEG-01', negCase({ ADT: 2 }, (bk) => [['Reshop_UnknownPaxId', 'unknown paxId PAX99 rejected (4xx, no offers)', (b) => rsCall(b, [P('ADT', 1, ['PAX99'])]), (ev, r, b) => {
  rejNo(ev, 'unknown paxId PAX99 rejected (4xx, no offers) (79663)', r);
  const body = JSON.stringify(r.res ?? ''); const leak = [...b.paxList.map(p => p.id), 'AHMED', 'OMAR', 'Automation'].filter(x => body.toUpperCase().includes(x.toUpperCase()) && !(r.status === 200));
  if (rejected(r)) ev.ok('error does not reveal the booking\'s passenger ids or names (79638)', !leak.length, `leaked: ${leak.join(',') || 'none'}; ${errOf(r).slice(0, 200)}`, r.correlationId);
}]]));
T('MS-SPL-NEG-02', negCase({ ADT: 2 }, (bk) => [
  ['Reshop_EmptyPaxIds_Count1', 'paxIds [] with count 1 rejected (4xx, no offers)', (b) => rsCall(b, [P('ADT', 1, [])])],
  ['Reshop_EmptyPaxIds_Count2', 'paxIds [] with count 2', (b) => rsCall(b, [P('ADT', 2, [])]), (ev, r) => ev.ok('paxIds [] with count 2: rejected, or treated as no ids (200 priced for both adults)', noOffers(r) || (r.status === 200 && same(typesOf(r.res?.offers?.[0]), ['ADT', 'ADT'])), `${t(r)}; ${typesOf(r.res?.offers?.[0]).join('+') || '-'}`, r.correlationId)]]));
T('MS-SPL-NEG-03', negCase({ ADT: 2 }, (bk) => [['Reshop_DuplicatePaxIds', 'the same paxId listed twice rejected (79666)', (b) => rsCall(b, [P('ADT', 2, [A(b, 0), A(b, 0)])])]]));
T('MS-SPL-NEG-04', negCase({ ADT: 2 }, (bk) => [
  ['Reshop_Count2_OneId', 'count 2 with one paxId rejected', (b) => rsCall(b, [P('ADT', 2, [A(b, 1)])])],
  ['Reshop_Count1_TwoIds', 'count smaller than the number of paxIds rejected (79662)', (b) => rsCall(b, [P('ADT', 1, [A(b, 0), A(b, 1)])])]]));
T('MS-SPL-NEG-05', negCase({ ADT: 2, CHD: 1 }, (bk) => [['Reshop_CHD_with_ADT_Id', 'a paxId under the wrong passenger type rejected (79664)', (b) => rsCall(b, [P('CHD', 1, [A(b, 0)])])]]));
T('MS-SPL-NEG-06', negCase({ ADT: 2 }, (bk) => [
  ['Reshop_EmptyStringPaxId', 'empty-string paxId rejected (79671)', (b) => rsCall(b, [P('ADT', 1, [''])])],
  ['Reshop_BlankPaxId', 'blank paxId rejected (79671)', (b) => rsCall(b, [P('ADT', 1, ['   '])])]]));
T('MS-SPL-NEG-07', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const ex = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_ExactCase');
  const lo = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1).toLowerCase()])], 'Reshop_LowerCase');
  ev.ok('lower-case paxId handled consistently: same result as the exact id, or rejected; no 5xx (79672)', lo.status < 500 && (noOffers(lo) || (lo.status === ex.status && same(typesOf(lo.res?.offers?.[0]), typesOf(ex.res?.offers?.[0])))), `exact ${t(ex)} (${typesOf(ex.res?.offers?.[0]).join('+') || '-'}) / lower ${t(lo)} (${typesOf(lo.res?.offers?.[0]).join('+') || '-'})`, lo.correlationId);
  return [null, `${ex.status}/${lo.status}`];
});
T('MS-SPL-NEG-08', negCase({ ADT: 2 }, (bk) => [['Reshop_NoPassengers', 'Reshop without passengers', (b) => L.reshop({ ...ids(b), searchCriteria: crit() }), (ev, r) => ev.ok('Reshop without passengers rejected 400 (79673)', r.status === 400, t(r), r.correlationId)]]));
T('MS-SPL-NEG-09', negCase({ ADT: 2, INF: 1 }, (bk) => [['Reshop_InfantOnly', 'an infant selected without its adult rejected (79675)', (b) => rsCall(b, [P('INF', 1, [infOf(b).id])])]]));
T('MS-SPL-NEG-10', negCase({ ADT: 2, INF: 1 }, (bk) => [['Reshop_ParentWithoutInfant', 'the infant\'s adult selected without the infant rejected (79676)', (b) => rsCall(b, [P('ADT', 1, [infOf(b).parent])])]]));
T('MS-SPL-NEG-11', negCase({ ADT: 2, CHD: 1 }, (bk) => [['Reshop_ChildOnly', 'a child selected alone rejected (79679)', (b) => rsCall(b, [P('CHD', 1, ofType(b, 'CHD'))])]]));
T('MS-SPL-NEG-12', async (ev) => {
  const a = await book(ev, { label: 'A_' }); if (!a.bk) return ['BLOCKED', a.blocked];
  const b = await book(ev, { label: 'B_', pax: { ADT: 3 } }); if (!b.bk) return ['BLOCKED', b.blocked];
  const foreign = b.bk.paxList.map(p => p.id).find(id => !a.bk.paxList.some(p => p.id === id));
  ev.note(`A ids ${J(a.bk.paxList.map(p => p.id))}; B ids ${J(b.bk.paxList.map(p => p.id))}; foreign id ${foreign}`);
  if (!foreign) return ['BLOCKED', 'no id of B that is absent on A'];
  const r = await RS(ev, a.bk, crit(), [P('ADT', 1, [foreign])], 'Reshop_A_with_B_PaxId'); rejNo(ev, 'paxId of another booking rejected with 409 (79665)', r, false);
  return [null, t(r)];
});
T('MS-SPL-NEG-13', async (ev) => {
  const a = await book(ev, { label: 'A_' }); if (!a.bk) return ['BLOCKED', a.blocked];
  const b = await book(ev, { label: 'B_' }); if (!b.bk) return ['BLOCKED', b.blocked];
  let rsA = await RS(ev, a.bk, crit(), [P('ADT', 1, [A(a.bk, 1)])], 'A_Reshop_Split');
  if (rsA.status !== 200) { ev.note(`A split Reshop ${t(rsA)}: using A's whole-booking Reshop as the A response`); rsA = await RS(ev, a.bk, crit(), L.paxArray(a.bk.pax), 'A_Reshop_Whole'); }
  const rsB = await RS(ev, b.bk, one(ORIGIN, DEST, D(38)), L.paxArray(b.bk.pax), 'B_Reshop');
  if (rsA.status !== 200 || rsB.status !== 200 || !nOff(rsB)) return ['BLOCKED', `Reshop A ${t(rsA)} / B ${t(rsB)}`];
  const r = ev.save(await L.reprice({ credentialsSelector: SEL, responseId: rsA.res.responseId, selectedOfferId: rsB.res.offers[0].offerId }), 'Reprice_ResponseA_OfferB');
  ev.ok('Reprice with A\'s responseId and B\'s offerId rejected (4xx), nothing priced', rejected(r) && !r.res?.selectedOffer, `${t(r)}${r.status === 200 ? '; priced ' + typesOf(r.res?.selectedOffer).join('+') : ''}`, r.correlationId);
  return [null, t(r)];
});
T('MS-SPL-NEG-14', negCase({ ADT: 2 }, (bk) => {
  const sp = 'PAX<script>alert(1)</script>', lg = 'A'.repeat(300);
  const chk = (val) => (ev, r) => { ev.ok(`special/long paxId rejected without a 5xx (79704)`, noOffers(r), t(r), r.correlationId); ev.ok('the sent paxId is not echoed back in the response (80806)', !JSON.stringify(r.res ?? '').includes(val), `reflected: ${JSON.stringify(r.res ?? '').includes(val)}`, r.correlationId); };
  return [['Reshop_SpecialCharPaxId', '', (b) => rsCall(b, [P('ADT', 1, [sp])]), chk(sp)], ['Reshop_LongPaxId', '', (b) => rsCall(b, [P('ADT', 1, [lg])]), chk(lg)]];
}));
T('MS-SPL-NEG-15', negCase({ ADT: 2 }, (bk) => [['Reshop_ValidPlusUnknown', 'a valid paxId mixed with an unknown one rejected (79663)', (b) => rsCall(b, [P('ADT', 2, [A(b, 0), 'PAX99'])])]]));
T('MS-SPL-NEG-16', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const { v } = await voidIn(ev, bk); if (v.status !== 200) return ['BLOCKED', `Void ${t(v)}`];
  const r = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split_AfterVoid'); rejNo(ev, 'split Reshop on a voided booking rejected (4xx, no offers)', r);
  return [null, t(r)];
});
T('MS-SPL-NEG-17', negCase({ ADT: 2 }, (bk) => [['Reshop_Split_SelectorUAE', 'split Reshop on an EGY booking under credentialsSelector UAE rejected (79705)', (b) => rsCall(b, [P('ADT', 1, [A(b, 1)])], { credentialsSelector: 'UAE' })]]));
const raw = (b, body, opts) => L.call('POST', 'api/v2/Reissue/Reshop', body, opts);
const splitBody = (b) => ({ supplier: L.SUPPLIER, credentialsSelector: b.sel, ...L.idOf(b), searchCriteria: crit(), passengers: [P('ADT', 1, [A(b, 1)])] });
T('MS-SPL-NEG-18', negCase({ ADT: 2 }, (bk) => [['Reshop_Split_NoApiKey', '', (b) => raw(b, splitBody(b), { key: 'omit' }), (ev, r) => ev.ok('split Reshop without x-api-key: 401', r.status === 401, t(r), r.correlationId)]]));
T('MS-SPL-NEG-19', negCase({ ADT: 2 }, (bk) => [
  ['Reshop_Split_SelectorXXX', '', (b) => raw(b, { ...splitBody(b), credentialsSelector: 'XXX' }), (ev, r) => ev.ok('unknown credentialsSelector XXX: 400', r.status === 400, t(r), r.correlationId)],
  ['Reshop_Split_NoSelector', '', (b) => { const x = splitBody(b); delete x.credentialsSelector; return raw(b, x); }, (ev, r) => ev.ok('missing credentialsSelector: 400', r.status === 400, t(r), r.correlationId)]]));
T('MS-SPL-NEG-20', negCase({ ADT: 2 }, (bk) => [['Reshop_Split_NoClientId', '', (b) => raw(b, splitBody(b), { clientId: null }), (ev, r) => { ev.ok('split Reshop without Client-Id: no 5xx', r.status < 500 && r.status > 0, t(r), r.correlationId); ev.note(`without Client-Id: ${t(r)} (${nOff(r)} offers)`); }]]));
T('MS-SPL-NEG-21', negCase({ ADT: 2 }, (bk) => [['Reshop_Split_SupplierGulfAir', 'EgyptAir PNR with supplier GulfAir rejected (4xx, no offers)', (b) => raw(b, { ...splitBody(b), supplier: 'GulfAir' })]]));
T('MS-SPL-NEG-22', negCase({ ADT: 2 }, (bk) => [['Reshop_Count1_NoPaxIds', 'Reshop without paxIds and fewer passengers than booked rejected with 409 (79660)', (b) => rsCall(b, [P('ADT', 1)]), (ev, r) => rejNo(ev, 'Reshop without paxIds and fewer passengers than booked rejected with 409 (79660)', r, false)]]));
T('MS-SPL-NEG-23', negCase({ ADT: 2 }, (bk) => [['Reshop_PaxIdsNotArray', '', (b) => rsCall(b, [{ passengerTypeCode: 'ADT', count: 1, paxIds: A(b, 1) }]), (ev, r) => ev.ok('paxIds as a string (not an array) rejected 400 (79670)', r.status === 400, `${t(r)}; ${nOff(r)} offers`, r.correlationId)]]));
T('MS-SPL-NEG-24', negCase({ ADT: 2, INF: 1 }, (bk) => [['Reshop_Infant_WrongAdult', 'an infant selected with the wrong adult rejected with 409 (79677)', (b) => rsCall(b, [P('ADT', 1, [ofType(b, 'ADT').find(x => x !== infOf(b).parent)]), P('INF', 1, [infOf(b).id])]), (ev, r) => rejNo(ev, 'an infant selected with the wrong adult rejected with 409 (79677)', r, false)]]));
T('MS-SPL-NEG-25', negCase({ ADT: 2, CHD: 1 }, (bk) => [['Reshop_SameIdTwoTypes', 'the same paxId under two passenger types rejected (79667)', (b) => rsCall(b, [P('ADT', 1, [A(b, 1)]), P('CHD', 1, [A(b, 1)])])]]));
T('MS-SPL-BND-01', negCase({ ADT: 2 }, (bk) => [['Reshop_100PaxIds', '', (b) => rsCall(b, [P('ADT', 100, Array.from({ length: 100 }, (_, i) => `PAX${i + 1}`))]), (ev, r) => ev.ok('100 paxIds rejected (4xx) within 60 s, no 5xx', noOffers(r) && r.ms < 60000, `${t(r)} in ${r.ms} ms`, r.correlationId)]]));
T('MS-SPL-BND-02', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 9 } }); if (!bk) return ['BLOCKED', blocked];
  const { sup } = await cap(ev, bk);
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 8)])], 'Reshop_Split_1of9'); gradePartial(ev, rs, ['ADT'], sup);
  return [null, `${t(rs)}; ${typesOf(rs.res?.offers?.[0]).length} passengers priced`];
});
T('MS-SPL-E2E-01', async (ev) => {
  const { bk, blocked } = await book(ev, { pax: { ADT: 2, CHD: 1, INF: 1 } }); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, crit(), [P('ADT', 1, [A(bk, 1)])], 'Reshop_Split'); if (rs.status === 200 && nOff(rs)) await RP(ev, rs, 'Reprice_Split');
  const { r, v, r2 } = await voidIn(ev, bk);
  ev.ok('voidCapability FullVoidOnlyAllowed before the Void', r.res?.voidCapability === 'FullVoidOnlyAllowed', `voidCapability ${r.res?.voidCapability}`, r.correlationId);
  ev.ok('Void 200 for every ticket of the 4-passenger booking', v.status === 200, `${t(v)}; voidTickets ${L.tickets(r.res).length}`, v.correlationId);
  ev.ok('after Void: tickets Voided (200) or a clear cancelled status', (r2.status === 200 && L.tickets(r2.res).every(x => x.ticketStatus === 'Voided')) || (rejected(r2) && /cancel|void/i.test(errOf(r2)) && !rawXml(r2)), `${t(r2)}${r2.status === 200 ? ' ' + tk(r2.res) : ''}${rawXml(r2) ? '; raw supplier payload in body' : ''}`, r2.correlationId);
  return [null, `Void ${v.status}; Retrieve after ${r2.status}`];
});
T('MS-SPL-E2E-02', async (ev) => {
  const { bk, blocked } = await book(ev); if (!bk) return ['BLOCKED', blocked];
  const rs = await RS(ev, bk, crit(), L.paxArray(bk.pax), 'Reshop_WholeBooking'); if (rs.status !== 200 || !nOff(rs)) return ['BLOCKED', `Reshop ${t(rs)}`];
  const rp = await RP(ev, rs); if (rp.status !== 200) return ['BLOCKED', `Reprice ${t(rp)}`];
  const ex = await EX(ev, bk, rp); if (ex.status !== 200) return ['BLOCKED', `Exchange ${t(ex)}`];
  const { r, v } = await voidIn(ev, bk, 'PostExchange_');
  const vc = r.res?.voidCapability;
  ev.ok('Void result matches the advertised voidCapability after an Exchange', (/NotAllowed|None/i.test(vc || '') && v.status >= 400) || (!/NotAllowed|None/i.test(vc || '') && v.status === 200), `voidCapability ${vc} (Exchange said ${J(ex.res?.voidCapability)}); Void ${t(v)}`, v.correlationId);
  ev.ok('Void error carries no raw supplier payload', v.status === 200 || !rawXml(v), rawXml(v) ? 'raw supplier payload in body' : 'clean', v.correlationId);
  return [null, `voidCapability ${vc}; Void ${v.status}`];
});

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
