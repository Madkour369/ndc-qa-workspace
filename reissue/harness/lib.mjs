// Reissue test harness core. The API key is read at runtime ONLY, from NDC_API_KEY or from a key file outside the
// workspace (NDC_KEY_FILE, default %USERPROFILE%\.ndc\ne9.key). It is never written to disk: call records store the
// request body and non-secret headers only, and mask() strips it from anything saved.
// Target defaults (2026-12-02 run): ne7 App Service (ne9 returned Azure 503), RiyadhAir / KSA.
// Override with NDC_BASE, NDC_SUPPLIER, NDC_SELECTOR. The same key file is used for ne7 unless NDC_KEY_FILE is set.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const BASE = (process.env.NDC_BASE || 'https://ndc-integration-stg-ne-7.azurewebsites.net/').replace(/\/?$/, '/');
// Short environment tag from the host (ne-7 -> ne7), used for evidence and PNR-log paths: riyadhair-ne7, riyadhair_ne7_pnr_log.md
export const ENV_TAG = (BASE.match(/-(ne)-(\d+)\./i) || []).slice(1).join('') || new URL(BASE).hostname.split('.')[0];
export const SUPPLIER = process.env.NDC_SUPPLIER || 'RiyadhAir';
export const SELECTOR = process.env.NDC_SELECTOR || 'KSA';
export const SCRATCH = process.env.NDC_SCRATCH || '.';
const KEY_FILE = process.env.NDC_KEY_FILE || path.join(os.homedir(), '.ndc', 'ne9.key');
const KEY = (process.env.NDC_API_KEY || (fs.existsSync(KEY_FILE) ? fs.readFileSync(KEY_FILE, 'utf8') : '')).trim();
if (!KEY) throw new Error(`API key missing: set NDC_API_KEY or create ${KEY_FILE}`);

export const calls = []; // every call, in order
let currentCase = null;
export const setCase = (id) => { currentCase = id; };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---- Masking (applied to every saved call record, evidence file and Notion text) ----
// Masks: API key, bookingToken, PCC / agent / agency identifiers and passwords, ticket numbers, passenger names and
// travel-document numbers. Literal values seen at runtime (tokens, ticket numbers, names) are also replaced wherever they
// appear inside other strings, e.g. raw supplier SOAP/XML echoed in an error body.
const literals = new Map(); // value -> replacement
export function registerSecret(value, label) {
  if (typeof value !== 'string' || value.trim().length < 3) return;
  literals.set(value.trim(), `<${label}>`);
}
registerSecret(KEY, 'masked-api-key');
const KEY_MASK = /^(x-api-key|apiKey|api_key|password|pwd|agtpwd|pcc|pseudoCityCode|agentId|agencyId|agentUser|agentSine|authorization|documentNumber)$/i;
const NAME_KEYS = /^(first|middle|last|firstName|middleName|lastName|givenName|surName|surname|fullName|passengerName|paxName)$/i;
const TICKET_KEYS = /^(ticketNumber|ticketNo|eTicketNumber|documentNo|originalTicketNumber|newTicketNumber|emdTicketNumber|connectedTicketNumber|emdNumber|documentNumberEmd)$/i;
const INLINE_SECRET = /((?:pcc|pseudoCityCode|PseudoCityCode|agentId|AgentID|agencyId|AgencyID|AgentSine|agtpwd|pwd|password|[\s<]u|[\s<]p)\s*(?:=|:)\s*["']?)([^"'\s<>,}]+)/g;
const TICKET_IN_TEXT = /\b\d{3}-?\d{10}\b/g; // 13-digit e-ticket numbers (3-digit airline prefix + 10)

function collect(o, parentKey) { // first pass: learn literal values that must be hidden everywhere
  if (Array.isArray(o)) { o.forEach(x => collect(x, parentKey)); return; }
  if (!o || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o)) {
    if (/^(tickets|emdTickets)$/i.test(parentKey || '') && /^\d{6,}$/.test(k)) registerSecret(k, 'ticket');
    if (typeof v === 'string') {
      if (/^bookingToken$/i.test(k)) registerSecret(v, 'masked-bookingToken');
      else if (TICKET_KEYS.test(k)) registerSecret(v, 'ticket');
      else if (NAME_KEYS.test(k)) registerSecret(v, 'name');
    } else collect(v, k);
  }
}
function scrubText(s) {
  let out = s;
  for (const [val, rep] of [...literals.entries()].sort((a, b) => b[0].length - a[0].length)) out = out.split(val).join(rep);
  return out.replace(XML_SENSITIVE, '$1<masked>$4').replace(INLINE_SECRET, '$1<masked>').replace(TICKET_IN_TEXT, '<ticket>');
}
// Raw supplier XML (OriginalSupplierRequest/Response): names, contact, agency/org ids, ticket/document numbers.
// Groups: $1 open tag (with $2 = element name), $3 value, $4 close tag.
const XML_SENSITIVE = /(<(?:[\w-]+:)?(GivenName|Surname|MiddleName|NamePrefix|OrgID|IATA_Number|AgencyID|PseudoCityID|AgentUserID|EmailAddressText|ContactNumber|PhoneNumberText|TicketNumber|TicketDocNbr|IdentityDocID|BirthDate|OwnerPassword)(?:\s[^>]*)?>)([^<]*)(<\/(?:[\w-]+:)?\2>)/g;
export function mask(obj) {
  collect(obj);
  const walk = (o, parentKey) => {
    if (Array.isArray(o)) return o.map(x => walk(x, parentKey));
    if (typeof o === 'string') return scrubText(o);
    if (!o || typeof o !== 'object') return o;
    const out = {};
    let i = 0;
    for (const [k, v] of Object.entries(o)) {
      const key = (/^(tickets|emdTickets)$/i.test(parentKey || '') && /^\d{6,}$/.test(k)) ? `<ticket-${++i}>` : scrubText(k);
      if (KEY_MASK.test(k)) out[key] = v == null || v === '' ? v : '<masked>';
      else if (/^bookingToken$/i.test(k)) out[key] = v == null || v === '' ? v : '<masked-bookingToken>';
      else if ((NAME_KEYS.test(k) || TICKET_KEYS.test(k)) && typeof v === 'string' && v) out[key] = NAME_KEYS.test(k) ? '<name>' : '<ticket>';
      else out[key] = walk(v, k);
    }
    return out;
  };
  return walk(obj);
}
export const maskText = (s) => scrubText(String(s)); // for Notion text and reports

export async function call(method, route, body, opts = {}) {
  const cid = opts.correlationId || crypto.randomUUID();
  const headers = { 'Content-Type': 'application/json', 'Client-Id': opts.clientId ?? 'NDC-Core', CorrelationId: cid };
  if (opts.key !== 'omit') headers['x-api-key'] = opts.key ?? KEY;
  if (opts.clientId === null) delete headers['Client-Id'];
  const url = BASE + route.replace(/^\//, '');
  const t0 = Date.now();
  let status = 0, text = '', rh = {}, err = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const ac = new AbortController();
      const to = setTimeout(() => ac.abort(), opts.timeoutMs ?? 240000);
      const res = await fetch(url, { method, headers, body: opts.raw !== undefined ? opts.raw : (body === undefined ? undefined : JSON.stringify(body)), signal: ac.signal });
      clearTimeout(to);
      status = res.status; text = await res.text(); rh = Object.fromEntries(res.headers.entries());
      err = null; break;
    } catch (e) { err = String(e.cause?.code || e.message); await sleep(1500); } // network error only; never retry on HTTP status
  }
  let json = null; try { json = JSON.parse(text); } catch { /* non-json */ }
  const rec = { n: calls.length + 1, case: currentCase, method, route, at: new Date(t0).toISOString(), ms: Date.now() - t0, correlationId: cid,
    respCorrelationId: rh['correlationid'] || rh['x-correlation-id'] || null, status, networkError: err,
    req: body === undefined ? (opts.raw ?? null) : body, res: json ?? text, reqHeaders: { 'Client-Id': headers['Client-Id'], CorrelationId: cid, 'x-api-key': headers['x-api-key'] ? '<masked>' : '<absent>' } };
  calls.push(rec);
  if (process.env.NDC_LOG) fs.appendFileSync(process.env.NDC_LOG, JSON.stringify(mask(rec)) + '\n');
  return rec;
}

// ---- Typed wrappers ----
const base = (b) => ({ supplier: SUPPLIER, credentialsSelector: SELECTOR, ...b });
export const search = (b, o) => call('POST', 'api/v2/FlightSearch/Search', base(b), o);
export const fareConfirm = (b, o) => call('POST', 'api/v2/FlightSearch/FareConfirm', base(b), o);
export const addPax = (b, o) => call('POST', 'api/v2/Passenger/AddPassengerDetails', base(b), o);
export const book = (b, o) => call('POST', 'api/v2/FlightBooking/Book', base(b), o);
export const hold = (b, o) => call('POST', 'api/v2/FlightBooking/Hold', base(b), o);
export const pnrReprice = (b, o) => call('POST', 'api/v2/FlightBooking/PnrReprice', base(b), o);
export const bookAfterHold = (b, o) => call('POST', 'api/v2/FlightBooking/BookAfterHold', base(b), o);
export const cancelAfterHold = (b, o) => call('POST', 'api/v2/FlightBooking/CancelAfterHold', base(b), o);
export const retrieve = (b, o) => call('POST', 'api/v2/FlightBooking/Retrieve', base(b), o);
export const voidTickets = (b, o) => call('POST', 'api/v2/FlightBooking/Void', base(b), o);
export const eligibility = (b, o) => call('POST', 'api/v2/Reissue/Eligibility', base(b), o);
export const reshop = (b, o) => call('POST', 'api/v2/Reissue/Reshop', base(b), o);
export const reprice = (b, o) => call('POST', 'api/v2/Reissue/Reprice', base(b), o);
export const exchange = (b, o) => call('POST', 'api/v2/Reissue/Exchange', base(b), o);

// ---- Dates ----
// Run date = today (UTC midnight), so every dplus(n) is a future date on the day the run happens.
// Pin it with NDC_RUN_DATE=YYYY-MM-DD to re-run a staged block with the same dates.
export const TODAY = (() => {
  const pinned = process.env.NDC_RUN_DATE;
  if (pinned) return new Date(pinned + 'T00:00:00Z');
  const n = new Date(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
})();
export const dplus = (n) => new Date(TODAY.getTime() + n * 86400000).toISOString().slice(0, 10) + 'T00:00:00';

// ---- Passengers (mirrors the Postman collection builder) ----
export function buildPax({ ADT = 1, CHD = 0, INF = 0 }, lastName = 'Automation') {
  const year = TODAY.getUTCFullYear();
  const iso = (d) => d.toISOString().slice(0, 10) + 'T00:00:00';
  const ymd = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const add = (d, n) => new Date(d.getTime() + n * 86400000);
  const run = String(Date.now()).slice(-6);
  const names = { ADT: ['Ahmed', 'Omar', 'Khaled', 'Youssef', 'Hassan', 'Tarek', 'Karim', 'Samir', 'Nabil'], CHD: ['Adam', 'Ali', 'Hamza', 'Ziad', 'Malek', 'Yassin', 'Fares', 'Selim', 'Rami'], INF: ['Taha', 'Eyad', 'Nour', 'Badr', 'Jad', 'Amr', 'Fadi', 'Sami', 'Wael'] };
  const prof = { ADT: { t: 'MR', b: ymd(year - 30, 5, 20) }, CHD: { t: 'MSTR', b: ymd(year - 8, 3, 10) }, INF: { t: 'MSTR', b: ymd(year - 1, 1, 15) } };
  const counts = { ADT, CHD, INF }; const list = {}; const adults = []; let n = 0;
  for (const type of ['ADT', 'CHD', 'INF']) for (let i = 0; i < counts[type]; i++) {
    n++; const key = `Pax${n}`; const p = prof[type];
    const first = names[type][i % 9] + (i >= 9 ? ' ' + String.fromCharCode(65 + i) : '');
    const name = { first, middle: '', last: lastName };
    list[key] = { title: p.t, name, birthDate: iso(p.b), gender: 'Male', passengerTypeCode: type, contactRefId: '1', nationality: 'EG', residentCountry: 'EG',
      parentPaxRefId: type === 'INF' ? adults[i] : null,
      travelDocument: { name, nationality: 'EG', expirationDate: iso(add(TODAY, 5 * 365)), issuanceDate: iso(type === 'INF' ? add(p.b, 30) : add(TODAY, -730)),
        documentNumber: `A${run}${String(n).padStart(2, '0')}`, documentType: 'Passport', gender: 'Male', birthCountry: 'EG', birthDate: iso(p.b), issuanceCountryCode: 'EG' } };
    if (type === 'ADT') adults.push(key);
  }
  const contacts = { '1': { email: 'automation@example.com', phone: { type: 'Personal', countryDialingCode: '+20', phoneNumber: '1001234567' }, address: { line1: 'Line 1', line2: 'Line 2', city: 'Cairo', countryCode: 'EG' } } };
  return { passengersList: list, contactsList: contacts, surName: lastName };
}
export const paxArray = (m) => ['ADT', 'CHD', 'INF'].filter(t => (m[t] || 0) > 0).map(t => ({ passengerTypeCode: t, count: m[t] }));

// ---- Booking arrange chain ----
export const bookings = []; // every PNR created (for cleanup)
export function tickets(resp) { return Object.values(resp?.tickets || {}); }

// Pick an offer by cabin ('Economy'|'Business'), optional journey index / specific rbd / first offer overall.
export function cabinOf(o) { return o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.cabinCode || ''; }
export function rbdOf(o) { return o?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.rbd || ''; }
export function pickOffer(sr, cabinWanted, { skip = 0 } = {}) {
  const offers = sr.offers || [];
  const list = cabinWanted ? offers.filter(o => new RegExp('^' + cabinWanted, 'i').test(cabinOf(o))) : offers;
  return list[skip] || null;
}
export async function arrange({ pax = { ADT: 1 }, origin = 'DXB', destination = 'MCT', date, returnDate, mode = 'Book', cabin, tag = '' } = {}) {
  const out = { ok: false, steps: {}, pax, tag };
  const criteria = [{ origin, destination, date }]; if (returnDate) criteria.push({ origin: destination, destination: origin, date: returnDate });
  const s = await search({ searchCriteria: criteria, passengers: paxArray(pax), applyUpselling: false, isDebug: false });
  out.steps.search = s; if (s.status !== 200 || !s.res?.offers?.length) { out.fail = `search ${s.status}`; return out; }
  let offer = mode === 'Hold' ? (s.res.offers.find(o => o.canBeHeld !== false) || s.res.offers[0]) : s.res.offers[0];
  if (cabin) { const o = pickOffer(s.res, cabin); if (!o) { out.fail = `no ${cabin} offer`; return out; } offer = o; }
  out.offer = offer;
  const fc = await fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }); out.steps.fareConfirm = fc;
  if (fc.status !== 200) { out.fail = `fareConfirm ${fc.status}`; return out; }
  const pp = buildPax(pax); out.surName = pp.surName; out.paxList = pp.passengersList;
  const ap = await addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }); out.steps.addPax = ap;
  if (ap.status !== 200) { out.fail = `addPax ${ap.status}`; return out; }
  const bodyBook = { responseId: ap.res.responseId, selectedOfferId: ap.res.offerId };
  const b = mode === 'Hold' ? await hold(bodyBook) : await book({ ...bodyBook, selectedBundles: null });
  out.steps[mode.toLowerCase()] = b; if (b.status !== 200 || !b.res?.pnr) { out.fail = `${mode} ${b.status}`; return out; }
  out.pnr = b.res.pnr; out.gdsPNR = b.res.gdsPNR ?? b.res.gdsPnr; out.bookingToken = b.res.bookingToken; out.created = Date.now();
  out.id = { pnr: out.pnr, gdsPNR: out.gdsPNR, bookingToken: out.bookingToken };
  const rec = { tag, pnr: out.pnr, mode, pax, route: `${origin}-${destination}`, date, tickets: tickets(b.res).map(t => t.ticketNumber), voided: null, finalStatus: 'Active/unknown' };
  bookings.push(rec); out.rec = rec;
  if (mode === 'Book') { const r = await retrieve({ ...out.id, surName: out.surName }); out.steps.retrieve = r; out.tickets = tickets(r.res); out.rec.tickets = out.tickets.map(t => t.ticketNumber); }
  out.ok = true; return out;
}
export const idOf = (bk) => ({ pnr: bk.pnr, gdsPNR: bk.gdsPNR, bookingToken: bk.bookingToken });

export async function voidBooking(bk) {
  const r = await retrieve({ ...idOf(bk), surName: bk.surName });
  const tk = tickets(r.res);
  if (!tk.length) { bk.rec.finalStatus = `No tickets to void (bookingStatus=${r.res?.bookingStatus}, retrieve ${r.status})`; bk.rec.voided = r.res?.bookingStatus === 'FullyCanceled'; return r; }
  const v = await voidTickets({ ...idOf(bk), surName: bk.surName, voidTickets: tk.filter(t => t.ticketStatus !== 'Voided').map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) });
  const r2 = await retrieve({ ...idOf(bk), surName: bk.surName });
  const left = tickets(r2.res).filter(t => t.ticketStatus !== 'Voided');
  bk.rec.voided = v.status === 200 && left.length === 0; bk.rec.finalStatus = bk.rec.voided ? 'Voided' : `Void ${v.status}; active tickets left: ${left.map(t => t.ticketNumber).join(',') || '?'}`;
  bk.rec.tickets = tickets(r2.res).map(t => `${t.ticketNumber}(${t.ticketStatus})`); bk.rec.bookingStatus = r2.res?.bookingStatus; bk.rec.voidCid = v.correlationId;
  return v;
}

// ---- Persistent state between staged runs (runtime data only; never contains the API key) ----
// Resolved at call time (not import time) so a caller can set NDC_STATE after importing this module.
const stateFile = () => process.env.NDC_STATE || 'state.json';
export function loadState() { try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return { bookings: {}, results: {}, callsIndex: [] }; } }
export function saveState(st) { fs.writeFileSync(stateFile(), JSON.stringify(st, null, 1)); }
// results: id -> {status, note, cids:[...], evidence:[call refs]}
export function result(st, id, status, note, extra = {}) {
  st.results[id] = { id, status, note, ...extra, cids: extra.cids || [...new Set(calls.filter(c => c.case === id).map(c => c.correlationId))] };
  console.log(`[${status}] ${id} :: ${note}`.slice(0, 260));
}
// Keep the minimal-evidence call refs of a failing case (full call data is stored in st.failCalls for later evidence export).
export function keepCalls(st, id) {
  st.failCalls = st.failCalls || {}; st.failCalls[id] = calls.filter(c => c.case === id).map(c => mask(c));
}
export function saveBooking(st, key, bk) {
  st.bookings[key] = { key, pnr: bk.pnr, gdsPNR: bk.gdsPNR, bookingToken: bk.bookingToken, surName: bk.surName, pax: bk.pax, rec: bk.rec, tickets: bk.tickets?.map(t => t), paxList: bk.paxList };
}
export const BK = (st, key) => st.bookings[key];
export function allBookingsFromState(st) { return Object.values(st.bookings); }

// ---- Case runner helpers ----
export const PASS = (note, obs) => ({ status: 'PASS', note, obs });
export const FAIL = (note, extra = {}) => ({ status: 'FAIL', note, ...extra });
export const BLOCKED = (note) => ({ status: 'BLOCKED', note });
export async function runCase(st, id, fn) {
  setCase(id);
  let r;
  try { r = await fn(); } catch (e) { r = { status: 'ERROR', note: 'harness error: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ') }; }
  result(st, id, r.status, r.note, { obs: r.obs, inferredFail: r.inferred, cids: r.ev ? [...new Set(r.ev.filter(Boolean).map(c => c.correlationId))] : undefined });
  if (r.status === 'FAIL' || r.status === 'ERROR') {
    if (r.ev && r.ev.length) { st.failCalls = st.failCalls || {}; st.failCalls[id] = r.ev.filter(Boolean).map(c => mask(c)); }
    else keepCalls(st, id);
  }
  saveState(st);
  return r;
}
export const amt = (m) => (m && typeof m === 'object') ? m.amount : undefined;
export const cur = (m) => (m && typeof m === 'object') ? m.currency : undefined;
export const r2 = (x) => Math.round(x * 100) / 100;
export const eq2 = (a, b) => Math.abs(a - b) < 0.005;
export const decOk = (x) => typeof x === 'number' && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
export async function refresh(bk) {
  const r = await retrieve({ ...idOf(bk), surName: bk.surName });
  return r;
}
export async function reshopFor(bk, criteria, pax, extra = {}) {
  return reshop({ ...idOf(bk), searchCriteria: criteria, passengers: pax || paxArray(bk.pax), ...extra });
}
export const errShape = (r) => typeof r.res === 'object' && r.res ? Object.keys(r.res).join(',') : '';
export const isErr = (r) => r.status >= 400;
