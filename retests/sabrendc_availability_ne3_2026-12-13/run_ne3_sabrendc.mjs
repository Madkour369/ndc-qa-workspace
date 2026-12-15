// Live retest of the 12 child Bugs of ADO User Story #64107 (SabreNDC Availability) on ne3 (Container App), 2026-12-13.
// Scenarios rebuilt from availability/reports/evidence_sabre_ndc_retest*/ with fresh dates; graded against each bug's Expected
// result and the behaviour agreed in its ADO comments. READ-ONLY toward ADO: no state/board change.
// Key: NDC_API_KEY (runtime only, never written). Payloads saved RAW; only credentials are redacted
// (x-api-key, Authorization, supplier SOAP Username/Password/Organization(PCC)/BinarySecurityToken/Nonce in isDebug XML).
// Usage: NDC_API_KEY=... node run_ne3_retest.mjs [bugId ...]      No Book / Hold / ticketing calls are made.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const BASE = (process.env.NDC_BASE || 'https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/').replace(/\/?$/, '/');
const KEY = (process.env.NDC_API_KEY || '').trim();
if (!KEY) { console.error('NDC_API_KEY is required (runtime only)'); process.exit(2); }
const OUT = path.dirname(fileURLToPath(import.meta.url));
const ONLY = process.argv.slice(2);
const SEL = 'EGY';
const T0 = new Date(Date.UTC(2026, 11, 13)); // run date 2026-12-13
const D = (n) => new Date(T0.getTime() + n * 86400000).toISOString().slice(0, 10) + 'T00:00:00Z';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- credential redaction (only) ----------
const SECRET_KEYS = /^(x-api-key|apiKey|api_key|authorization|proxy-authorization|password|pwd|pat|personalAccessToken|accessToken|refreshToken|clientSecret|client_secret|username|binarySecurityToken|bookingToken)$/i;
const XML_RE = /(<(?:[\w-]+:)?(Username|Password|Organization|BinarySecurityToken|Nonce|PasswordDigest|PseudoCityID|PseudoCityCode|AgentUserID|AgencyID|IATA_Number|OrgID|OwnerPassword|AgentSine|CPAId|IATANumber)(?:\s[^>]*)?>)([^<]*)(<\/(?:[\w-]+:)?\2>)/g;
const ATTR_RE = /\b(PseudoCityCode|Username|Password|Organization|AgentSine)=(["'])([^"']*)\2/g;
const scrubStr = (s) => s.split(KEY).join('<redacted-api-key>').replace(XML_RE, '$1<redacted>$4').replace(ATTR_RE, '$1=$2<redacted>$2').replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/g, '$1 <redacted>');
const scrub = (o) => Array.isArray(o) ? o.map(scrub) : typeof o === 'string' ? scrubStr(o) : o && typeof o === 'object'
  ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, SECRET_KEYS.test(k) && v != null && v !== '' ? '<redacted>' : scrub(v)])) : o;

// ---------- HTTP + evidence ----------
const ROUTES = { Availability: 'api/V2/FlightSearch/Availability', SelectAvailability: 'api/V2/FlightSearch/SelectAvailability', FareConfirm: 'api/v2/FlightSearch/FareConfirm', AddPassengerDetails: 'api/v2/Passenger/AddPassengerDetails', SeatMap: 'api/v2/SeatMap/Seat' };
let lastSabre = 0;
class Ctx {
  constructor(bug) { this.bug = bug; this.n = 0; this.dir = path.join(OUT, String(bug)); fs.mkdirSync(this.dir, { recursive: true }); this.calls = []; }
  async call(ep, label, body, supplier) {
    if (/Sabre/.test(supplier)) { const w = 2500 - (Date.now() - lastSabre); if (w > 0) await sleep(w); lastSabre = Date.now(); }
    const cid = crypto.randomUUID(), url = BASE + ROUTES[ep], t = Date.now();
    const headers = { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: cid, 'x-api-key': KEY };
    let status = 0, text = '', rh = {}, err = null;
    try { const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) }); status = r.status; text = await r.text(); rh = Object.fromEntries(r.headers.entries()); }
    catch (e) { err = String(e.cause?.code || e.name || e.message); }
    if (/Sabre/.test(supplier)) lastSabre = Date.now();
    let json = null; try { json = JSON.parse(text); } catch { }
    const n = ++this.n, ms = Date.now() - t;
    const file = `${String(n).padStart(2, '0')}_${ep}_${label}`.replace(/[^\w.+-]+/g, '_').slice(0, 110) + '_req_res.json';
    const rec = { bug: this.bug, step: n, endpoint: `POST ${ROUTES[ep]}`, url, environment: 'ne3 (' + BASE + ')', executedAtUtc: new Date(t).toISOString(), durationMs: ms, correlationId: cid,
      responseCorrelationId: rh['correlationid'] || rh['x-correlation-id'] || null, httpStatus: status, networkError: err,
      request: { headers: { ...headers, 'x-api-key': '<redacted>' }, body }, response: { httpStatus: status, body: json ?? text },
      note: 'Raw staging payloads. Only credentials are redacted (x-api-key and supplier SOAP credentials inside isDebug XML).' };
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify(scrub(rec), null, 2));
    const c = { n, ep, label, status, cid, ms, err, body: json ?? text, file };
    this.calls.push({ n, ep, label, status, cid, ms, err, file, error: status >= 400 || err ? errText(c.body) || err : undefined });
    return c;
  }
}
const errText = (b) => !b ? '' : typeof b === 'string' ? b.slice(0, 300) : [b.ErrorCode ?? b.errorCode, b.ErrorMessage ?? b.errorMessage, ...(b.Context || b.context || []).map(c => ((c.Name ?? c.name) ? (c.Name ?? c.name) + ': ' : '') + (c.Value ?? c.value))].filter(Boolean).join(' | ');
const fmt = (c) => `HTTP ${c.status}${c.err ? ' ' + c.err : ''}${c.status >= 400 ? " '" + errText(c.body).slice(0, 220) + "'" : ''} (${c.cid})`;

// ---------- request builders / parsers ----------
const paxOf = (adt, chd = 0, inf = 0) => [['ADT', adt], ['CHD', chd], ['INF', inf]].filter(([, n]) => n).map(([passengerTypeCode, count]) => ({ passengerTypeCode, count }));
const avBody = (supplier, legs, pax, isDebug = false) => ({ supplier, credentialsSelector: SEL, searchCriteria: legs.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt })), passengers: pax, isDebug });
const party = (pax) => pax.filter(p => p.passengerTypeCode !== 'INF').reduce((a, p) => a + p.count, 0);
function journeysOf(av) {
  const out = [];
  for (const od of av?.originDestinations || []) for (const j of od.journeys || []) out.push({ jid: j.journeyRefId, od: `${od.origin}-${od.destination}`,
    segs: (j.segments || []).map(s => ({ sid: s.segmentRefId, seg: av.flightSegments?.[s.segmentRefId] || {}, classes: (s.cabins || []).flatMap(c => (c.bookingClasses || []).map(b => ({ ...b, cabin: c.cabin }))) })) });
  return out;
}
const flightOf = (seg) => `${seg.marketingCarrierCode}${seg.marketingFlightNumber}`;
const jName = (j) => j.segs.map(s => flightOf(s.seg)).join('+');
const rank = (b) => (/ECONOMY/i.test(b.cabin) ? 0 : /PREMIUM/i.test(b.cabin) ? 1 : /BUSINESS/i.test(b.cabin) ? 2 : 3);
const candidates = (seg, need) => seg.classes.filter(b => (b.seatsAvailable ?? 9) >= need).sort((a, b) => rank(a) - rank(b) || (b.seatsAvailable ?? 0) - (a.seatsAvailable ?? 0));
const selBody = (supplier, av, picks) => { const ids = {}; for (const p of picks) { ids[p.jid] ||= {}; ids[p.jid][p.sid] = p.id; /* ne3 contract: string for both suppliers (ne7 archive sent an array for SabreAtpco; ne3 rejects it with 400 errorCode 1001) */ } return { supplier, credentialsSelector: SEL, availabilityId: av.availabilityId, responseId: av.responseId, bookingClassIds: ids }; };
const fcBody = (supplier, sel) => ({ supplier, credentialsSelector: SEL, ResponseId: sel.responseId, selectedOfferId: sel.offerId });
const fcSeg = (fc, seg) => Object.values(fc?.flightSegments || {}).find(s => s.origin === seg.origin && s.destination === seg.destination && s.departureDateTime === seg.departureDateTime);
// Select + FareConfirm a journey, trying up to `tries` class choices; returns the first priced chain (or the last attempt).
async function price(ctx, supplier, av, j, need, tries = 2, pick) {
  let last = null;
  for (let k = 0; k < tries; k++) {
    const picks = j.segs.map(s => { const c = pick ? pick(s) : candidates(s, need); if (!c.length) return null; const b = c[Math.min(k, c.length - 1)]; return { jid: j.jid, sid: s.sid, id: b.bookingClassId, code: b.bookingCode, cabin: b.cabin }; });
    if (picks.some(p => !p)) return last || { ok: false, reason: 'no class with enough seats' };
    const tag = `${jName(j)}_${picks.map(p => p.code).join('')}`;
    const sel = await ctx.call('SelectAvailability', tag, selBody(supplier, av, picks), supplier);
    if (sel.status !== 200) { last = { ok: false, sel, picks, tag }; continue; }
    const fc = await ctx.call('FareConfirm', tag, fcBody(supplier, sel.body), supplier);
    last = { ok: fc.status === 200, sel, fc, picks, tag };
    if (last.ok) return last;
  }
  return last;
}
const PAXDATA = (n) => ({ title: 'Mr', name: { first: ['Omar', 'Karim', 'Tarek'][n] || 'Omar', middle: '', last: 'Automation' }, nationality: 'EG', residentCountry: 'EG', birthDate: '1985-03-02T00:00:00.000Z', gender: 'male', passengerTypeCode: 'ADT', contactRefId: '0',
  travelDocument: { name: { first: ['Omar', 'Karim', 'Tarek'][n] || 'Omar', middle: '', last: 'Automation' }, nationality: 'EG', expirationDate: '2032-10-01T00:00:00.000Z', issuanceDate: '2023-10-01T00:00:00.000Z', documentNumber: 'A2345601', documentType: 'PASSPORT', gender: 'male', birthCountry: 'EG', birthDate: '1985-03-02T00:00:00.000Z', issuanceCountryCode: 'EG' } });
const CONTACT = { 0: { Email: 'automation@example.com', phone: { type: 'Personal', countryDialingCode: '+20', phoneNumber: '1001234567' }, Address: { Line1: 'Line 1', Line2: 'Floor 8', City: 'CAIRO', CountryCode: 'EG' } } };

const SUP = 'SabreNDC';
const R = (result, expected, actual, extra = {}) => ({ result, expected, actual, ...extra });
const av1 = (c, label, legs, pax = paxOf(1), dbg = false) => c.call('Availability', label, avBody(SUP, legs, pax, dbg), SUP);
const nextPage = (c, label, availabilityId, responseId) => c.call('Availability', label, { supplier: SUP, credentialsSelector: SEL, availabilityId, responseId, isDebug: false }, SUP);
const allClasses = (b) => journeysOf(b).flatMap(j => j.segs.flatMap(s => s.classes.map(k => ({ ...k, j: jName(j), seg: s.seg }))));
// count clear-text (not masked) values of a sensitive XML element in the raw response; values are never printed
const clearCount = (text, tag) => (text.match(new RegExp(`<(?:[\\w-]+:)?${tag}(?:\\s[^>]*)?>([^<]*)</(?:[\\w-]+:)?${tag}>`, 'g')) || [])
  .map(m => m.replace(/^<[^>]*>|<\/[^>]*>$/g, '')).filter(v => v && !/^\**$|^<?(masked|redacted)>?$|^x+$/i.test(v.trim())).length;
const tagCount = (text, tag) => (text.match(new RegExp(`<(?:[\\w-]+:)?${tag}(?:\\s[^>]*)?>`, 'g')) || []).length;

const TESTS = {
  66121: async (c) => { // pagination to page 5 must not time out
    let av = null; const tried = [];
    for (const [o, d, pax] of [['LHR', 'DOH', paxOf(1)], ['CAI', 'JED', paxOf(2, 0, 1)], ['LHR', 'JFK', paxOf(1)], ['CAI', 'DXB', paxOf(1)]]) {
      const x = await av1(c, `${o}-${d}`, [[o, d, D(14)]], pax); tried.push(`${o}-${d} ${fmt(x)} ${x.ms} ms hasMoreResults=${x.body?.hasMoreResults}`);
      if (x.status === 200 && x.body.hasMoreResults) { av = x; break; }
    }
    if (!av) return R('INCONCLUSIVE', 'A search with more pages', `no search returned hasMoreResults=true: ${tried.join('; ')}`);
    const rows = [...tried]; let cur = av.body, bad = 0, pages = 1;
    while (cur?.hasMoreResults && pages < 5) {
      const n = await nextPage(c, `NextPage_${pages + 1}`, cur.availabilityId, cur.responseId); pages++;
      const to = n.err || n.status >= 500 || /TimedOut|Timed Out/i.test(JSON.stringify(n.body)); if (to) bad++;
      rows.push(`page ${pages} ${fmt(n)} ${n.ms} ms${n.status === 200 ? ' hasMoreResults=' + n.body.hasMoreResults + ' pageNumber=' + n.body.pageNumber : ''}`);
      if (n.status !== 200) break; cur = n.body;
    }
    return R(bad ? 'FAIL' : 'PASS', 'Every next-page call (up to page 5) returns results or a clean end of results, never a timeout', rows.join('; '));
  },
  66126: async (c) => {
    const av = await av1(c, 'CAI-JED', [['CAI', 'JED', D(14)]]); if (av.status !== 200) return R('INCONCLUSIVE', '', fmt(av));
    const cl = allClasses(av.body), nul = cl.filter(k => !k.cabin);
    return R(cl.length ? (nul.length ? 'FAIL' : 'PASS') : 'INCONCLUSIVE', 'cabin populated (ECONOMY/BUSINESS/FIRST) for every booking class', `${fmt(av)}: ${cl.length} booking classes, cabin null ${nul.length}; cabins seen ${[...new Set(cl.map(k => k.cabin))].join(',')}`);
  },
  66132: async (c) => { // error responses with isDebug=false must not carry OriginalSupplierRequest/Response
    const calls = [await av1(c, 'XXX-JED_isDebugFalse', [['XXX', 'JED', D(14)]], paxOf(2, 0, 1)), await av1(c, 'HBE-LHR_isDebugFalse', [['HBE', 'LHR', D(14)]]), await av1(c, 'CAI-JED_9999_isDebugFalse', [['CAI', 'JED', '9999-12-31T00:00:00Z']])];
    const av = await av1(c, 'CAI-DOH', [['CAI', 'DOH', D(14)]]);
    if (av.status === 200) {
      calls.push(await c.call('SelectAvailability', 'UnknownJourneyRefId_isDebugFalse', selBody(SUP, av.body, [{ jid: 'UNKNOWNJOURNEY==', sid: 'UNKNOWNSEGMENT==', id: 'X' }]), SUP));
      const j = journeysOf(av.body).find(j => j.segs.length === 1 && candidates(j.segs[0], 1).length); // supplier-side error path (409 from the supplier offer match)
      if (j) calls.push(await c.call('SelectAvailability', `Valid_${jName(j)}_isDebugFalse`, selBody(SUP, av.body, [{ jid: j.jid, sid: j.segs[0].sid, id: candidates(j.segs[0], 1)[0].bookingClassId }]), SUP));
    }
    const errs = calls.filter(x => x.status >= 400), leak = errs.filter(x => { const b = x.body || {}; return ['OriginalSupplierRequest', 'OriginalSupplierResponse', 'originalSupplierRequest', 'originalSupplierResponse'].some(k => b[k] != null && b[k] !== ''); });
    return R(!errs.length ? 'INCONCLUSIVE' : leak.length ? 'FAIL' : 'PASS', 'Error responses with isDebug=false carry no OriginalSupplierRequest / OriginalSupplierResponse',
      `${errs.length} error responses, ${leak.length} with raw supplier payloads. ` + calls.map(x => `${x.label} → ${fmt(x)}${leak.includes(x) ? ' [OriginalSupplier* present]' : ''}`).join('; '));
  },
  67494: async (c) => {
    const x = await av1(c, 'LowerCase_cai-jed', [['cai', 'jed', D(14)]], paxOf(2, 0, 1), true);
    if (x.status === 400) return R('PASS', 'Codes normalised to upper case (or 400)', fmt(x));
    const b = x.body || {}; const codes = [...(b.originDestinations || []).flatMap(o => [o.origin, o.destination]), ...Object.values(b.flightSegments || {}).flatMap(s => [s.origin, s.destination])];
    const lower = codes.filter(v => v && v !== v.toUpperCase());
    return R(x.status === 200 && !lower.length ? 'PASS' : 'FAIL', 'Airport codes normalised to upper case everywhere in the response (or 400)', `${fmt(x)}; originDestinations ${JSON.stringify((b.originDestinations || []).map(o => `${o.origin}-${o.destination}`))}; lower-case values: ${lower.length ? [...new Set(lower)].join(',') : 'none'}`);
  },
  67498: async (c) => {
    const x = await av1(c, 'Date_9999-12-31', [['CAI', 'JED', '9999-12-31T00:00:00Z']], paxOf(2, 0, 1), true);
    return R(x.status >= 400 && x.status < 500 ? 'PASS' : 'FAIL', "HTTP 400 (date outside the bookable window), never 5xx", fmt(x));
  },
  67499: async (c) => { // isDebug=true must not show Sabre login (wsse:Username), PCC (Organization / CPAId)
    const xs = [await av1(c, 'RT_CAI-DXB_isDebug', [['CAI', 'DXB', D(7)], ['DXB', 'CAI', D(14)]], paxOf(1), true), await av1(c, 'OW_LHR-JFK_isDebug', [['LHR', 'JFK', D(10)]], paxOf(1), true)];
    const rows = []; let clear = 0;
    for (const x of xs) { const t = typeof x.body === 'string' ? x.body : JSON.stringify(x.body);
      const k = { Username: [tagCount(t, 'Username'), clearCount(t, 'Username')], Organization: [tagCount(t, 'Organization'), clearCount(t, 'Organization')], CPAId: [tagCount(t, 'CPAId'), clearCount(t, 'CPAId')], Password: [tagCount(t, 'Password'), clearCount(t, 'Password')], BinarySecurityToken: [tagCount(t, 'BinarySecurityToken'), clearCount(t, 'BinarySecurityToken')] };
      clear += Object.values(k).reduce((a, [, n]) => a + n, 0);
      rows.push(`${x.label} ${fmt(x)}: debug payload ${t.length} chars; ${Object.entries(k).map(([n, [tot, cl]]) => `${n} ${cl}/${tot} in clear`).join(', ')}`); }
    return R(clear ? 'FAIL' : 'PASS', 'isDebug payloads mask the Sabre username, PCC/Organization (incl. eb:CPAId), password and security token', rows.join('; ') + ' (values not printed; saved evidence is redacted)');
  },
  67500: async (c) => {
    const u = await av1(c, 'UnknownAirport_XXX-JED', [['XXX', 'JED', D(14)]]), n = await av1(c, 'NoService_HBE-LHR', [['HBE', 'LHR', D(14)]]);
    const okU = u.status === 400, okN = n.status === 200 && n.body?.pageNumber === 1 && (n.body?.originDestinations || []).length === 1;
    const shape = (x) => x.status === 200 ? ` pageNumber=${x.body.pageNumber} originDestinations=${JSON.stringify((x.body.originDestinations || []).map(o => ({ od: `${o.origin}-${o.destination}`, journeys: (o.journeys || []).length })))}` : '';
    return R(okU && okN ? 'PASS' : 'FAIL', 'Unknown airport → HTTP 400; valid route without inventory → HTTP 200, pageNumber 1, one originDestinations entry with empty journeys', `XXX-JED → ${fmt(u)}${shape(u)}; HBE-LHR → ${fmt(n)}${shape(n)}`);
  },
  67501: async (c) => { // FareConfirm must price the selected class/cabin (premium classes)
    const rows = []; let n = 0, bad = 0;
    for (const [o, d] of [['CAI', 'DOH'], ['CAI', 'DXB']]) {
      if (n >= 3) break;
      const av = await av1(c, `${o}-${d}`, [[o, d, D(14)]]); if (av.status !== 200) { rows.push(`${o}-${d} ${fmt(av)}`); continue; }
      for (const j of journeysOf(av.body).slice(0, 6)) {
        if (n >= 3) break;
        const prem = (s) => s.classes.filter(b => /FIRST|BUSINESS/i.test(b.cabin) && (b.seatsAvailable ?? 9) >= 1);
        if (!j.segs.every(s => prem(s).length)) continue;
        const r = await price(c, SUP, av.body, j, 1, 1, prem);
        if (!r?.ok) { rows.push(`${jName(j)} not priced (${r?.fc ? fmt(r.fc) : r?.sel ? 'Select ' + fmt(r.sel) : r?.reason})`); continue; }
        n++; const sd = r.fc.body.selectedOffer?.passengerFareBreakdown?.[0]?.segmentDetails || [];
        const cmp = r.picks.map((p, i) => ({ sel: `${p.code}/${p.cabin}`, got: `${sd[i]?.rbd}/${sd[i]?.cabinCode}` }));
        const mism = cmp.filter(x => x.sel.toUpperCase() !== x.got.toUpperCase()); if (mism.length) bad++;
        rows.push(`${r.tag}: selected ${cmp.map(x => x.sel).join('+')} → FareConfirm ${cmp.map(x => x.got).join('+')} ${mism.length ? '✗' : '✓'} (${r.fc.cid})`);
      }
    }
    return R(bad ? 'FAIL' : n ? 'PASS' : 'INCONCLUSIVE', 'FareConfirm prices exactly the selected booking class and cabin (or a classified error)', `${n} premium-class chains priced, ${bad} mismatched: ${rows.join('; ')}`);
  },
  67503: async (c) => {
    const rows = []; const all = [];
    for (const [o, d] of [['LHR', 'JFK'], ['CAI', 'DXB'], ['CAI', 'DOH']]) {
      const x = await av1(c, `${o}-${d}`, [[o, d, D(14)]]); if (x.status !== 200) { rows.push(`${o}-${d} ${fmt(x)}`); continue; }
      const segs = Object.values(x.body.flightSegments || {}); all.push(...segs);
      const cs = segs.filter(s => s.operatingCarrierCode && s.operatingCarrierCode !== s.marketingCarrierCode), nn = segs.filter(s => s.operatingFlightNumber == null || s.operatingFlightNumber === '');
      rows.push(`${o}-${d} ${fmt(x)}: ${segs.length} segments, codeshare ${cs.length}, operatingFlightNumber null ${nn.length}${cs.length ? ' e.g. ' + cs.slice(0, 4).map(s => `${flightOf(s)} op ${s.operatingCarrierCode}${s.operatingFlightNumber ?? '/null'}`).join(', ') : ''}`);
    }
    const bad = all.filter(s => s.operatingFlightNumber == null || s.operatingFlightNumber === ''), cs = all.filter(s => s.operatingCarrierCode && s.operatingCarrierCode !== s.marketingCarrierCode);
    return R(!all.length ? 'INCONCLUSIVE' : bad.length ? 'FAIL' : 'PASS', 'operatingFlightNumber populated on every segment (= marketing number for own metal)', `${all.length - bad.length}/${all.length} segments populated (${cs.length} codeshare). ${rows.join('; ')}`, { codeshareSegments: cs.length });
  },
  67504: async (c) => {
    const a = await av1(c, 'Search_A_CAI-JED', [['CAI', 'JED', D(14)]], paxOf(2, 0, 1)), b = await av1(c, 'Search_B_CAI-DXB', [['CAI', 'DXB', D(15)]]);
    if (a.status !== 200 || b.status !== 200) return R('INCONCLUSIVE', '', `A ${fmt(a)}; B ${fmt(b)}`);
    const mix = await nextPage(c, 'NextPage_availabilityIdA_responseIdB', a.body.availabilityId, b.body.responseId);
    const ctl = a.body.hasMoreResults ? await nextPage(c, 'NextPage_Control_A_A', a.body.availabilityId, a.body.responseId) : null;
    return R(mix.status >= 400 && mix.status < 500 ? 'PASS' : 'FAIL', "HTTP 400/404 'responseId does not belong to availabilityId'", `availabilityId A + responseId B → ${fmt(mix)}; control A/A → ${ctl ? fmt(ctl) : 'not run (A has no more results)'}`);
  },
  SELPROBE: async (c) => { // is any SabreNDC SelectAvailability priceable on ne3? (needed to judge #67501)
    const rows = []; let ok = 0, n = 0; let fcOk = 0;
    for (const [o, d, dd] of [['CAI', 'DOH', 14], ['CAI', 'DXB', 21], ['LHR', 'DOH', 14], ['CAI', 'JED', 10], ['DOH', 'LHR', 30]]) {
      const av = await av1(c, `${o}-${d}`, [[o, d, D(dd)]]); if (av.status !== 200) { rows.push(`${o}-${d} ${fmt(av)}`); continue; }
      for (const j of journeysOf(av.body).filter(j => j.segs.length === 1).slice(0, 3)) {
        const b = candidates(j.segs[0], 1)[0]; if (!b) continue; n++;
        const s = await c.call('SelectAvailability', `${jName(j)}_${b.bookingCode}`, selBody(SUP, av.body, [{ jid: j.jid, sid: j.segs[0].sid, id: b.bookingClassId }]), SUP);
        let fcTxt = '';
        if (s.status === 200) { ok++; const fc = await c.call('FareConfirm', `${jName(j)}_${b.bookingCode}`, fcBody(SUP, s.body), SUP); if (fc.status === 200) fcOk++; fcTxt = `, FareConfirm ${fmt(fc)}`; }
        rows.push(`${o}-${d} ${jName(j)} ${b.bookingCode}/${b.cabin} → Select ${fmt(s)}${fcTxt}`);
      }
    }
    return R(ok ? 'PASS' : 'FAIL', 'SelectAvailability prices at least some economy offers returned by Availability', `${ok}/${n} selects HTTP 200, ${fcOk} FareConfirm 200. ${rows.join('; ')}`);
  },
  67510: async (c) => {
    const pax = paxOf(4, 3, 2), need = party(pax); const rows = []; let total = 0; const low = []; const seen = new Set();
    for (const [o, d, dd] of [['CAI', 'DXB', 14], ['CAI', 'DOH', 3], ['LHR', 'DOH', 2], ['CAI', 'JED', 5]]) {
      const av = await av1(c, `${o}-${d}_4ADT3CHD2INF`, [[o, d, D(dd)]], pax); if (av.status !== 200) { rows.push(`${o}-${d} ${fmt(av)}`); continue; }
      const cl = allClasses(av.body); total += cl.length; cl.forEach(k => seen.add(k.seatsAvailable));
      const l = cl.filter(k => k.seatsAvailable != null && k.seatsAvailable > 0 && k.seatsAvailable < need); low.push(...l);
      rows.push(`${o}-${d} ${D(dd).slice(0, 10)} ${fmt(av)}: ${cl.length} classes, ${l.length} below ${need} seats`);
    }
    const exercised = [...seen].some(s => s != null && s < 9);
    return R(!total ? 'INCONCLUSIVE' : low.length ? 'FAIL' : 'PASS', `No booking class with 0 < seatsAvailable < ${need} (ADT+CHD)`, `${total} classes, ${low.length} with fewer than ${need} seats${low.length ? ': ' + low.slice(0, 6).map(k => `${k.j} ${k.bookingCode}=${k.seatsAvailable}`).join(', ') : ''}; seat counts seen ${[...seen].sort((x, y) => x - y).join(',')}${exercised ? '' : ' (every class shows 9 seats, so the filter could not be exercised with low-seat inventory)'}. ${rows.join('; ')}`, { filterExercised: exercised });
  },
  67512: async (c) => {
    const av = await av1(c, 'CAI-DOH', [['CAI', 'DOH', D(14)]]); if (av.status !== 200) return R('INCONCLUSIVE', '', fmt(av));
    const js = journeysOf(av.body).filter(j => j.segs.length === 1 && candidates(j.segs[0], 1).length);
    if (js.length < 2) return R('INCONCLUSIVE', '', 'fewer than 2 direct journeys with seats');
    const [a, b] = js, ca = candidates(a.segs[0], 1)[0], cb = candidates(b.segs[0], 1)[0];
    const ctl = await c.call('SelectAvailability', 'Control', selBody(SUP, av.body, [{ jid: a.jid, sid: a.segs[0].sid, id: ca.bookingClassId }]), SUP);
    const n1 = await c.call('SelectAvailability', 'UnknownJourneyRefId', selBody(SUP, av.body, [{ jid: 'UNKNOWNJOURNEY==', sid: a.segs[0].sid, id: ca.bookingClassId }]), SUP);
    const n2 = await c.call('SelectAvailability', 'UnknownSegmentRefId', selBody(SUP, av.body, [{ jid: a.jid, sid: 'UNKNOWNSEGMENT==', id: ca.bookingClassId }]), SUP);
    const n3 = await c.call('SelectAvailability', 'BookingClassFromOtherJourney', selBody(SUP, av.body, [{ jid: a.jid, sid: a.segs[0].sid, id: cb.bookingClassId }]), SUP);
    const ok = [n1, n2, n3].every(x => x.status === 400);
    return R(ok ? 'PASS' : 'FAIL', 'HTTP 400 naming the invalid journeyRefId / segmentRefId / bookingClassId (control 200)', `Control ${jName(a)} ${ca.bookingCode} → ${fmt(ctl)}; unknown journeyRefId → ${fmt(n1)}; unknown segmentRefId → ${fmt(n2)}; class ${cb.bookingCode} of ${jName(b)} under ${jName(a)} → ${fmt(n3)}`);
  },
};

(async () => {
  const ids = (ONLY.length ? ONLY : Object.keys(TESTS)).map(String);
  const sumFile = path.join(OUT, 'retest_results.json');
  const prev = fs.existsSync(sumFile) ? JSON.parse(fs.readFileSync(sumFile, 'utf8')) : { story: 64107, results: {} };
  for (const id of ids) {
    const ctx = new Ctx(id); const t = Date.now(); let res;
    try { res = await TESTS[id](ctx); } catch (e) { res = R('INCONCLUSIVE', '', 'runner error: ' + e.message); }
    res = { bug: +id, story: 64107, ...res, durationSec: Math.round((Date.now() - t) / 1000), calls: ctx.calls, host: BASE, ranAtUtc: new Date(t).toISOString() };
    prev.results[id] = scrub(res); fs.writeFileSync(sumFile, JSON.stringify(prev, null, 1));
    console.log(`#${id} ${res.result.padEnd(12)} ${res.calls.length} calls ${res.durationSec}s | ${scrubStr(res.actual).slice(0, 420)}`);
  }
})();
