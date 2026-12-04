// RiyadhAir / KSA Reissue run: shared config and helpers (ported from the OmanAirV17 blocks).
// Runtime state (bookingTokens, ticket numbers) lives OUTSIDE the workspace: NDC_STATE (default %USERPROFILE%\.ndc\rx_<env>_state.json).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../lib.mjs';
export { L };
export const { PASS, FAIL, BLOCKED, runCase, amt, cur, eq2, r2, decOk } = L;

export const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'); // .../reissue
export const EV_DIR = path.join(WS, 'evidence', `${L.SUPPLIER.toLowerCase()}-${L.ENV_TAG}`);
export const PNR_LOG = path.join(WS, `${L.SUPPLIER.toLowerCase()}_${L.ENV_TAG}_pnr_log.md`);
fs.mkdirSync(EV_DIR, { recursive: true });
if (!process.env.NDC_STATE) process.env.NDC_STATE = path.join(os.homedir(), '.ndc', `rx_${L.ENV_TAG}_state.json`);
if (!process.env.NDC_LOG) process.env.NDC_LOG = path.join(EV_DIR, 'calls.masked.jsonl');

// ---------- Routes (confirmed on ne7 by capcheck / capcheck2, 2026-12-02) ----------
export const MAIN = { o: 'RUH', d: 'JED' };      // base one-way direct route (most bookings)
export const B_RT = { o: 'RUH', d: 'DXB' };      // booking B route (differs from A)
export const ALT_DEST = 'CAI';                    // destination-change target (RUH->CAI direct)
export const ECO = 'Economy', PREM = 'Economy Premium', BUS = 'Business';
export const FAM = 'Smart';                      // default fare family for bookings
export const crit = (o, d, k) => ({ origin: o, destination: d, date: L.dplus(k) });
export const main = (k) => [crit(MAIN.o, MAIN.d, k)];

// ---------- Response helpers ----------
export const tk = (r) => L.tickets(r?.res);
export const bodyText = (r) => typeof r?.res === 'string' ? r.res : JSON.stringify(r?.res ?? '');
export const noData = (r) => !/"offers"\s*:\s*\[\s*\{|"isChangeable"\s*:\s*true|"selectedOffer"\s*:\s*\{|"tickets"\s*:\s*\{\s*"/.test(bodyText(r));
export const errOf = (r) => { const x = r?.res; if (!x || typeof x !== 'object') return typeof x === 'string' ? x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 120) : '';
  const code = x.ErrorCode ?? x.errorCode ?? x.code ?? x.errors?.[0]?.code ?? x.title ?? ''; const msg = x.ErrorMessage ?? x.errorMessage ?? x.message ?? x.detail ?? x.errors?.[0]?.message ?? '';
  const ctx = x.Context ?? x.context; return `${code} ${String(msg).slice(0, 140)}${ctx ? ' ctx=' + JSON.stringify(ctx).slice(0, 140) : ''}${x.errors && !x.errors[0]?.code ? ' errors=' + JSON.stringify(x.errors).slice(0, 160) : ''}`.trim(); };
export const cabinOf = (o) => o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.cabinCode || '';
export const isCab = (o, c) => String(cabinOf(o)).toLowerCase() === c.toLowerCase();
export const journeysOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean);
export const segsOf = (res, o) => journeysOf(res, o).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
export const famOf = (res, o) => res?.priceClasses?.[o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.priceClassRefId]?.priceClassName || '';
export const rxOnly = (res, o) => segsOf(res, o).every(s => s.marketingCarrierCode === 'RX' && s.operatingCarrierCode === 'RX');
export const route = (res, o) => journeysOf(res, o).map(j => ({ origin: j.origin, destination: j.destination, stops: j.numberOfStops, dep: res.flightSegments?.[j.segmentRefIds[0]]?.departureDateTime }));
export const segs = (res) => Object.values(res?.flightSegments || {}).map(s => `${s.origin}-${s.destination} ${s.departureDateTime}`);
export const flightKey = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber}@${s.departureDateTime}`).join('+');
/** Offers matching a cabin / fare family / stops, RX-operated only. */
export function pick(res, { cabin = ECO, fam, stops, notFlights } = {}) {
  return (res?.offers || []).filter(o => rxOnly(res, o) && isCab(o, cabin) && (!fam || famOf(res, o) === fam)
    && (stops == null || journeysOf(res, o).every(j => j.numberOfStops === stops)) && (!notFlights || flightKey(res, o) !== notFlights));
}
export const pick1 = (res, opt) => pick(res, opt)[0] || pick(res, { ...opt, fam: undefined })[0] || null;

export const mpIssues = (o) => {
  const m = o?.modifyPrice, out = [];
  if (!m) return ['no modifyPrice'];
  const b = amt(m.baseDifference), t = amt(m.taxDifference), tw = amt(m.totalPayableWithoutPenalty), p = amt(m.penalty), tp = amt(m.totalPayable);
  if (![b, t, tw, p, tp].every(x => typeof x === 'number')) { out.push('missing numeric amount'); return out; }
  if (!eq2(r2(b + t), tw)) out.push(`baseDifference+taxDifference ${r2(b + t)} != totalPayableWithoutPenalty ${tw}`);
  if (!eq2(r2(tw + p), tp)) out.push(`totalPayableWithoutPenalty+penalty ${r2(tw + p)} != totalPayable ${tp}`);
  const pf = m.passengerFareBreakdown || []; const sum = (f) => r2(pf.reduce((a, x) => a + (amt(x[f]) || 0) * (x.passengerQuantity ?? 1), 0));
  if (pf.length) {
    if (!eq2(sum('paxTotalAmount'), tp)) out.push(`sum(paxTotalAmount x qty) ${sum('paxTotalAmount')} != totalPayable ${tp}`);
    if (!eq2(sum('paxBaseAmount'), b)) out.push(`sum(paxBaseAmount x qty) ${sum('paxBaseAmount')} != baseDifference ${b}`);
    if (!eq2(sum('paxTotalTaxAmount'), t)) out.push(`sum(paxTotalTaxAmount x qty) ${sum('paxTotalTaxAmount')} != taxDifference ${t}`);
    if (!eq2(sum('penalty'), p)) out.push(`sum(pax penalty x qty) ${sum('penalty')} != penalty ${p}`);
  }
  return out;
};

// ---------- State / bookings ----------
export const st = L.loadState();
st.bookings ||= {}; st.results ||= {}; st.meta ||= {};
export const bk = (k) => st.bookings[k];
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export async function retr(b) { let r; for (let i = 0; i < 4; i++) { r = await L.retrieve({ ...L.idOf(b), surName: b.surName }); if (r.status === 200) return r; if (r.status === 409 && /cancel/i.test(bodyText(r))) return r; await sleep(5000); } return r; }

/** Search -> FareConfirm -> AddPassengerDetails -> Book|Hold (-> Retrieve). legs: [[o,d,dplusDays],...] */
export async function book(key, { pax = { ADT: 1 }, legs = [[MAIN.o, MAIN.d, 30]], cabin = ECO, fam = FAM, stops, mode = 'Book', routeType = 'one-way direct', purpose = '', skip = 0 }) {
  if (st.bookings[key]) throw new Error(`book(${key}): key already used by PNR ${st.bookings[key].pnr}; every case books a fresh PNR (pick a new key)`);
  L.setCase('ARRANGE-' + key);
  const criteria = legs.map(([o, d, k]) => crit(o, d, k));
  const out = { key, ok: false, steps: {} };
  const s = await L.search({ searchCriteria: criteria, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false });
  out.steps.search = s;
  const cands = s.status === 200 ? (pick(s.res, { cabin, fam, stops }).length ? pick(s.res, { cabin, fam, stops }) : pick(s.res, { cabin, stops })) : [];
  const offer = cands[Math.min(skip, Math.max(0, cands.length - 1))] || null;
  const fail = (why, r) => { console.log(`ARRANGE ${key} FAILED: ${why} ${r ? 'HTTP ' + r.status + ' ' + errOf(r) : ''}`); st.meta.arrangeFail = { ...(st.meta.arrangeFail || {}), [key]: `${why} ${r ? r.status + ' ' + errOf(r) : ''}` }; L.saveState(st); return null; };
  if (!offer) return fail(`search ${s.status}: no ${cabin}/${fam} RX offer`, s);
  const fc = await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId });
  if (fc.status !== 200) return fail('fareConfirm', fc);
  const pp = L.buildPax(pax);
  const ap = await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList });
  if (ap.status !== 200) return fail('addPassengerDetails', ap);
  const bb = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId };
  const b = mode === 'Hold' ? await L.hold(bb) : await L.book({ ...bb, selectedBundles: null });
  if (b.status !== 200 || !b.res?.pnr) return fail(mode, b);
  const rec = { key, pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax, mode, routeType, purpose,
    itinerary: criteria.map(c => `${c.origin}-${c.destination} ${c.date.slice(0, 10)}`).join(' + '), cabin: `${cabinOf(offer)}/${famOf(s.res, offer)}`, flights: flightKey(s.res, offer),
    orderId: b.res.orderId ?? b.res.orderID ?? null, createdAt: new Date().toISOString(), bookCid: b.correlationId, status: mode === 'Hold' ? 'Held' : 'Ticketed', voided: false, keep: false, history: [] };
  if (mode === 'Book') { const r = await retr(rec); rec.tickets = tk(r).map(t => ({ n: t.ticketNumber, s: t.ticketStatus, c: t.carrierCode })); rec.bookingStatus = r.res?.bookingStatus; rec.voidCapability = r.res?.voidCapability; }
  st.bookings[key] = rec; L.saveState(st); writePnrLog();
  console.log(`ARRANGE ${key} OK pnr=${rec.pnr} ${rec.itinerary} ${rec.cabin} ${mode} tickets=${rec.tickets?.length ?? 0} statuses=${[...new Set((rec.tickets || []).map(t => t.s))]} bookingStatus=${rec.bookingStatus}`);
  return rec;
}
export function note(key, text) { const b = st.bookings[key]; if (!b) return; b.history.push(`${new Date().toISOString().slice(11, 19)} ${text}`); L.saveState(st); writePnrLog(); }
export async function refreshTickets(key) { const b = st.bookings[key]; const r = await retr(b); if (r.status === 200) { b.tickets = tk(r).map(t => ({ n: t.ticketNumber, s: t.ticketStatus, c: t.carrierCode })); b.bookingStatus = r.res?.bookingStatus; b.voidCapability = r.res?.voidCapability; } else b.bookingStatus = `Retrieve ${r.status} ${errOf(r).slice(0, 60)}`; L.saveState(st); writePnrLog(); return r; }

// PNR log: PNRs and statuses only; ticket NUMBERS are never written (counts and statuses only).
export function writePnrLog() {
  const rows = Object.values(st.bookings).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const tstat = (b) => { const t = b.tickets || []; if (!t.length) return b.mode === 'Hold' ? 'none (held)' : '0'; const c = {}; for (const x of t) c[x.s] = (c[x.s] || 0) + 1; return `${t.length}: ` + Object.entries(c).map(([k, v]) => `${v} ${k}`).join(', '); };
  const lines = [
    `# ${L.SUPPLIER} ${L.ENV_TAG} Reissue run: PNR log`, '',
    `Host: ${L.BASE}  |  supplier ${L.SUPPLIER}, selector ${L.SELECTOR}  |  run date ${L.TODAY.toISOString().slice(0, 10)}`, '',
    'Ticket numbers are not written here (masking rule). Counts and statuses only. "KEEP" = kept unvoided for follow-up/retest.', '',
    `**${rows.length} PNRs created. ${rows.filter(b => b.voided).length} voided/cancelled. ${rows.filter(b => !b.voided).length} still active${rows.some(b => b.keep) ? ` (${rows.filter(b => b.keep).length} marked KEEP)` : ''}.**`, '',
    '| Key | PNR | Order ID (gdsPNR) | Route type | Itinerary (booked) | Pax | Cabin/family | Purpose | Tickets (count: status) | Booking status | Void status | Void CorrelationId |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map(b => `| ${b.key} | ${b.pnr} | ${b.gdsPNR ?? ''}${b.orderId ? ' / ' + b.orderId : ''} | ${b.routeType} | ${b.itinerary} | ${Object.entries(b.pax).filter(([, v]) => v).map(([k, v]) => v + ' ' + k).join(' + ')} | ${b.cabin} | ${b.purpose} | ${tstat(b)} | ${b.bookingStatus ?? ''} | ${b.keep ? '**KEEP (follow-up)**' : (b.voided ? '**Voided**' : 'Active, not voided yet')}${b.voidNote ? ' ' + b.voidNote : ''} | ${b.voidCid ?? ''} |`),
    '', '## History', '', ...rows.flatMap(b => b.history.length ? [`- **${b.key} ${b.pnr}**: ${b.history.join('; ')}`] : []), '',
  ];
  // NDC_PNR_LOG_PREVIOUS: an earlier run's log (separate state file), kept in the same PNR log file under "Earlier runs".
  const prev = process.env.NDC_PNR_LOG_PREVIOUS && fs.existsSync(process.env.NDC_PNR_LOG_PREVIOUS) ? fs.readFileSync(process.env.NDC_PNR_LOG_PREVIOUS, 'utf8') : '';
  if (prev) lines.push('', '---', '', '## Earlier runs (separate state file)', '', prev.replace(/^# /m, '### '));
  fs.writeFileSync(PNR_LOG, L.maskText(lines.join('\n')));
}

// ---------- Case helpers ----------
export async function expectReject(id, r, { codes = [400], field, inferred = false, allow200 = false, note: nt = '' } = {}) {
  return runCase(st, id, async () => {
    const t = `HTTP ${r.status} ${errOf(r)}`.trim();
    if (r.status >= 500) return FAIL(`${t} (server error)`, { ev: [r], inferred });
    if (codes.includes(r.status) && noData(r)) { const named = field ? new RegExp(field, 'i').test(bodyText(r)) : true; return PASS(`${t}${nt}`, named ? undefined : `error does not name the faulty field "${field}"`); }
    if (allow200 && r.status === 200) return PASS(`${t} accepted (allowed alternative)`, 'accepted instead of rejected');
    return FAIL(`expected ${codes.join('/')}${allow200 ? '/200' : ''}, got ${t}`, { ev: [r], inferred });
  });
}
export const drop = (obj, ...ks) => { const c = JSON.parse(JSON.stringify(obj)); for (const k of ks) { const p = k.split('.'); let t = c; for (let i = 0; i < p.length - 1; i++) t = t[p[i]]; delete t[p[p.length - 1]]; } return c; };
/** Full Eligibility -> Reshop -> Reprice -> (delay) -> Exchange -> Retrieve chain. pick(res) chooses the offer. */
export async function chain(b, criteria, pickFn, { delay = 0, pax } = {}) {
  const before = await retr(b); const el = await L.eligibility(L.idOf(b)); const rs = await L.reshopFor(b, criteria, pax);
  const offer = rs.status === 200 ? pickFn(rs.res) : null; if (!offer) return { before, el, rs, fail: `no matching offer (Reshop HTTP ${rs.status} ${errOf(rs)}; offers ${rs.res?.offers?.length ?? 0})` };
  const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: offer.offerId });
  if (rp.status !== 200) return { before, el, rs, offer, rp, fail: `Reprice HTTP ${rp.status} ${errOf(rp)}` };
  if (delay) await sleep(delay);
  const ex = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId });
  if (ex.status !== 200) return { before, el, rs, offer, rp, ex, fail: `Exchange HTTP ${ex.status} ${errOf(ex)}` };
  const after = await retr(b);
  if (ex.res?.bookingToken && ex.res.bookingToken !== b.bookingToken) { b.history.push(`bookingToken changed by Exchange`); }
  return { before, el, rs, offer, rp, ex, after, ev: [before, el, rs, rp, ex, after] };
}
export const ok200 = (c) => [c.el, c.rs, c.rp, c.ex, c.after].every(r => r?.status === 200);
export const failAll = async (ids, c) => { for (const id of ids) await runCase(st, id, async () => FAIL(`chain stopped: ${c.fail}`, { ev: [c.before, c.el, c.rs, c.rp, c.ex].filter(Boolean) })); };
export const save = () => { L.saveState(st); writePnrLog(); };
