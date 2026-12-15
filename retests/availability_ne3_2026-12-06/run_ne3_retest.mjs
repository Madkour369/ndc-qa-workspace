// Live retest of the 24 child Bugs of ADO User Stories #64106 (Amadeus Availability) and #67726 (SabreAtpco Availability)
// on App Service 3. Scenarios rebuilt from availability/reports/evidence_*_retest*/ with fresh dates and fresh ids,
// graded against the behaviour agreed in each bug's ADO comments (see GRADING notes per test).
// Key: NDC_API_KEY (runtime only, never written). Payloads saved RAW; only credentials are redacted
// (x-api-key, Authorization, supplier SOAP Username/Password/Organization(PCC)/BinarySecurityToken/Nonce in isDebug XML).
// Usage: NDC_API_KEY=... node run_ne3_retest.mjs [bugId ...]      No Book / Hold / ticketing calls are made.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const BASE = (process.env.NDC_BASE || 'https://ndc-integration-stg-ne-3.azurewebsites.net/').replace(/\/?$/, '/');
const KEY = (process.env.NDC_API_KEY || '').trim();
if (!KEY) { console.error('NDC_API_KEY is required (runtime only)'); process.exit(2); }
const OUT = path.dirname(fileURLToPath(import.meta.url));
const ONLY = process.argv.slice(2);
const SEL = 'EGY';
const T0 = new Date(Date.UTC(2026, 11, 6)); // run date 2026-12-06
const D = (n) => new Date(T0.getTime() + n * 86400000).toISOString().slice(0, 10) + 'T00:00:00Z';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- credential redaction (only) ----------
const SECRET_KEYS = /^(x-api-key|apiKey|api_key|authorization|proxy-authorization|password|pwd|pat|personalAccessToken|accessToken|refreshToken|clientSecret|client_secret|username|binarySecurityToken|bookingToken)$/i;
const XML_RE = /(<(?:[\w-]+:)?(Username|Password|Organization|BinarySecurityToken|Nonce|PasswordDigest|PseudoCityID|PseudoCityCode|AgentUserID|AgencyID|IATA_Number|OrgID|OwnerPassword|AgentSine)(?:\s[^>]*)?>)([^<]*)(<\/(?:[\w-]+:)?\2>)/g;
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
    if (supplier === 'SabreAtpco') { const w = 2500 - (Date.now() - lastSabre); if (w > 0) await sleep(w); lastSabre = Date.now(); }
    const cid = crypto.randomUUID(), url = BASE + ROUTES[ep], t = Date.now();
    const headers = { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: cid, 'x-api-key': KEY };
    let status = 0, text = '', rh = {}, err = null;
    try { const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) }); status = r.status; text = await r.text(); rh = Object.fromEntries(r.headers.entries()); }
    catch (e) { err = String(e.cause?.code || e.name || e.message); }
    if (supplier === 'SabreAtpco') lastSabre = Date.now();
    let json = null; try { json = JSON.parse(text); } catch { }
    const n = ++this.n, ms = Date.now() - t;
    const file = `${String(n).padStart(2, '0')}_${ep}_${label}`.replace(/[^\w.+-]+/g, '_').slice(0, 110) + '_req_res.json';
    const rec = { bug: this.bug, step: n, endpoint: `POST ${ROUTES[ep]}`, url, environment: 'App Service 3 (ne3)', executedAtUtc: new Date(t).toISOString(), durationMs: ms, correlationId: cid,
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

// ---------- tests (GRADING follows the behaviour agreed in each bug's ADO comments) ----------
const R = (result, expected, actual, extra = {}) => ({ result, expected, actual, ...extra });
async function codeshare(ctx, sup, routes, field) { // field: 'operating' (#67561) | 'marketing' (#68238)
  const rows = []; let priced = 0, bad = 0, tried = 0;
  for (const [o, d, dt] of routes) {
    const av = await ctx.call('Availability', `${o}-${d}`, avBody(sup, [[o, d, dt]], paxOf(1)), sup);
    if (av.status !== 200) { rows.push(`${o}-${d} Availability ${fmt(av)}`); continue; }
    const cs = journeysOf(av.body).filter(j => j.segs.length === 1 && flightOf(j.segs[0].seg) !== `${j.segs[0].seg.operatingCarrierCode}${j.segs[0].seg.operatingFlightNumber}`);
    rows.push(`${o}-${d} ${dt.slice(0, 10)}: ${cs.length} codeshare journeys`);
    for (const j of cs.slice(0, 5)) {
      tried++; const r = await price(ctx, sup, av.body, j, 1, 2); const s = j.segs[0].seg;
      if (!r?.ok) { rows.push(`  ${jName(j)} op ${s.operatingCarrierCode}${s.operatingFlightNumber}: not priced (${r?.fc ? fmt(r.fc) : r?.sel ? 'Select ' + fmt(r.sel) : r?.reason})`); continue; }
      priced++; const f = fcSeg(r.fc.body, s);
      const want = field === 'operating' ? `${s.operatingCarrierCode}/${s.operatingFlightNumber}` : `${s.marketingCarrierCode}/${s.marketingFlightNumber}`;
      const got = !f ? 'segment not found' : field === 'operating' ? `${f.operatingCarrierCode}/${f.operatingFlightNumber}` : `${f.marketingCarrierCode}/${f.marketingFlightNumber}`;
      const ok = want === got; if (!ok) bad++;
      rows.push(`  ${r.tag}: Availability ${field} ${want} / FareConfirm ${got} ${ok ? '✓' : '✗'} (FareConfirm ${r.fc.cid})`);
    }
  }
  return R(bad ? 'FAIL' : priced ? 'PASS' : 'INCONCLUSIVE', field === 'operating' ? 'FareConfirm keeps operatingCarrierCode/FlightNumber exactly as Availability' : 'FareConfirm keeps the marketing carrier/flight of the selected codeshare offer (operating as operating data)',
    `${priced} of ${tried} codeshare offers priced, ${bad} mismatched. ` + rows.join('; '));
}
async function flightTimes(ctx) { // #67567 / #68388 (agreed per #68388: intermediate connecting legs may be 0 - Amadeus limitation)
  const av = await ctx.call('Availability', 'CAI-JFK', avBody('Amadeus', [['CAI', 'JFK', D(7)]], paxOf(1)), 'Amadeus');
  if (av.status !== 200) return R('FAIL', 'HTTP 200 with flights', `Availability ${fmt(av)}`);
  const js = journeysOf(av.body), conn = js.filter(j => j.segs.length > 1), direct = js.filter(j => j.segs.length === 1);
  const z = (s) => !(s.seg.flightTime > 0);
  const inter0 = conn.flatMap(j => j.segs.slice(0, -1).filter(z)).length, interAll = conn.reduce((a, j) => a + j.segs.length - 1, 0);
  const final0 = conn.filter(j => z(j.segs.at(-1))).length, direct0 = direct.filter(j => z(j.segs[0])).length;
  const sample = conn.slice(0, 4).map(j => j.segs.map(s => `${flightOf(s.seg)} ${s.seg.origin}-${s.seg.destination} ${s.seg.flightTime}`).join(' / ')).join('; ');
  const strict = inter0 === 0 && final0 === 0 && direct0 === 0;
  return R(final0 || direct0 ? 'FAIL' : 'PASS', 'Direct and final connecting segments carry a positive flightTime; intermediate connecting segments may be 0 (Amadeus limitation agreed in #68388)',
    `CAI-JFK ${D(7).slice(0, 10)}: ${js.length} journeys (${direct.length} direct, ${conn.length} connecting). flightTime 0/null: intermediate ${inter0}/${interAll}, final ${final0}/${conn.length}, direct ${direct0}/${direct.length}. ${strict ? 'Every segment > 0.' : ''} Sample: ${sample} (Availability ${av.cid})`, { strictPerSegment: strict });
}
async function seatMap(ctx, sup) { // #67575 / #67889: agreed "supplier does not support seat map" -> 409 OperationNotSupported expected
  const av = await ctx.call('Availability', 'CAI-DXB', avBody(sup, [['CAI', 'DXB', D(10)]], paxOf(1)), sup);
  if (av.status !== 200) return R('INCONCLUSIVE', '', `Availability ${fmt(av)}`);
  let r = null; for (const j of journeysOf(av.body).filter(j => j.segs.length === 1).slice(0, 4)) { r = await price(ctx, sup, av.body, j, 1, 2); if (r?.ok) break; }
  if (!r?.ok) return R('INCONCLUSIVE', 'SeatMap answers 409 OperationNotSupported (agreed) or a seat map', `no offer could be priced to reach SeatMap (${r?.fc ? fmt(r.fc) : ''})`);
  const ap = await ctx.call('AddPassengerDetails', r.tag, { supplier: sup, credentialsSelector: SEL, fareConfirmResponseId: r.fc.body.responseId, SelectedOfferId: r.fc.body.selectedOffer?.offerId, passengersList: { Pax1: PAXDATA(0) }, contactsList: CONTACT }, sup);
  if (ap.status !== 200) return R('INCONCLUSIVE', '', `AddPassengerDetails ${fmt(ap)}`);
  const sm = await ctx.call('SeatMap', r.tag, { supplier: sup, credentialsSelector: SEL, ResponseId: r.fc.body.responseId, SelectedOfferId: ap.body.offerId }, sup);
  const ok = sm.status === 200 || (sm.status === 409 && /OperationNotSupported/i.test(errText(sm.body)));
  return R(ok ? 'PASS' : 'FAIL', 'SeatMap → HTTP 409 OperationNotSupported (supplier does not support seat maps, agreed on the bug) or HTTP 200 with a seat map', `${r.tag}: SeatMap ${fmt(sm)}`);
}
async function selectNegatives(ctx, sup) { // #67577 / #67891
  const pax = sup === 'Amadeus' ? paxOf(2, 0, 1) : paxOf(1); const need = party(pax);
  const route = sup === 'Amadeus' ? ['CAI', 'JED', D(10)] : ['CAI', 'DXB', D(10)];
  const av = await ctx.call('Availability', `${route[0]}-${route[1]}`, avBody(sup, [route], pax), sup);
  if (av.status !== 200) return R('INCONCLUSIVE', '', `Availability ${fmt(av)}`);
  const js = journeysOf(av.body).filter(j => j.segs.length === 1 && candidates(j.segs[0], need).length);
  if (js.length < 2) return R('INCONCLUSIVE', '', 'fewer than 2 direct journeys with seats');
  const [a, b] = js, ca = candidates(a.segs[0], need)[0], cb = candidates(b.segs[0], need)[0];
  const ctl = await ctx.call('SelectAvailability', 'Control', selBody(sup, av.body, [{ jid: a.jid, sid: a.segs[0].sid, id: ca.bookingClassId }]), sup);
  const n1 = await ctx.call('SelectAvailability', 'UnknownJourneyRefId', selBody(sup, av.body, [{ jid: 'UNKNOWNJOURNEY==', sid: a.segs[0].sid, id: ca.bookingClassId }]), sup);
  const n2 = await ctx.call('SelectAvailability', 'UnknownSegmentRefId', selBody(sup, av.body, [{ jid: a.jid, sid: 'UNKNOWNSEGMENT==', id: ca.bookingClassId }]), sup);
  const n3 = await ctx.call('SelectAvailability', 'BookingClassFromOtherJourney', selBody(sup, av.body, [{ jid: a.jid, sid: a.segs[0].sid, id: cb.bookingClassId }]), sup);
  const ok = [n1, n2, n3].every(c => c.status === 400);
  return R(ok ? 'PASS' : 'FAIL', 'HTTP 400 naming the invalid journeyRefId / segmentRefId / bookingClassId (control 200)',
    `Control ${jName(a)} ${ca.bookingCode} → ${fmt(ctl)}; unknown journeyRefId → ${fmt(n1)}; unknown segmentRefId → ${fmt(n2)}; class ${cb.bookingCode} of ${jName(b)} under ${jName(a)} → ${fmt(n3)}`);
}
async function fcPriceCompare(ctx, what) { // #67570 flightTime, #67571 operating carrier
  const rows = []; let n = 0, bad = 0;
  for (const [pax, dt] of [[paxOf(1), D(4)], [paxOf(2, 0, 1), D(10)]]) {
    const av = await ctx.call('Availability', `CAI-JED_${party(pax)}pax`, avBody('Amadeus', [['CAI', 'JED', dt]], pax), 'Amadeus');
    if (av.status !== 200) { rows.push(`Availability ${fmt(av)}`); continue; }
    for (const j of journeysOf(av.body).filter(j => j.segs.length === 1).slice(0, 4)) {
      const r = await price(ctx, 'Amadeus', av.body, j, party(pax), 2); if (!r?.ok) { rows.push(`${jName(j)} not priced (${r?.fc ? fmt(r.fc) : r?.reason || ''})`); continue; }
      n++; const s = j.segs[0].seg, f = fcSeg(r.fc.body, s);
      const a = what === 'time' ? String(s.flightTime) : `${s.operatingCarrierCode}/${s.operatingFlightNumber}`;
      const b = !f ? 'segment not found' : what === 'time' ? String(f.flightTime) : `${f.operatingCarrierCode}/${f.operatingFlightNumber}`;
      const ok = a === b && !/null|undefined/.test(b); if (!ok) bad++;
      rows.push(`${r.tag} Availability ${a} / FareConfirm ${b} ${ok ? '✓' : '✗'} (${r.fc.cid})`);
    }
  }
  return R(bad ? 'FAIL' : n ? 'PASS' : 'INCONCLUSIVE', what === 'time' ? 'FareConfirm flightTime equals the Availability flightTime for the same segment' : 'FareConfirm operatingCarrierCode/FlightNumber equal Availability (never null)', `${n} priced chains, ${bad} mismatched: ${rows.join('; ')}`);
}

const TESTS = {
  // ---------------- #64106 Amadeus ----------------
  67561: (c) => codeshare(c, 'Amadeus', [['LHR', 'JFK', D(10)], ['CAI', 'DXB', D(10)]], 'operating'),
  67562: async (c) => {
    const cases = [['OW_' + D(365).slice(0, 10), [['CAI', 'JED', D(365)]]], ['OW_' + D(383).slice(0, 10), [['CAI', 'JED', D(383)]]], ['RT_return_' + D(370).slice(0, 10), [['CAI', 'JED', D(10)], ['JED', 'CAI', D(370)]]]];
    const out = []; for (const [l, legs] of cases) out.push([l, await c.call('Availability', l, avBody('Amadeus', legs, paxOf(2, 0, 1), true), 'Amadeus')]);
    const ok = out.every(([, x]) => x.status === 400 && /window/i.test(errText(x.body)));
    return R(ok ? 'PASS' : 'FAIL', "HTTP 400 'Departure date must be within the bookable window' (not 409 A08 CHECK DATE)", out.map(([l, x]) => `${l} → ${fmt(x)}`).join('; '));
  },
  67564: async (c) => {
    const x = await c.call('Availability', 'LowerCase_cai-jed', avBody('Amadeus', [['cai', 'jed', D(10)]], paxOf(2, 0, 1), true), 'Amadeus');
    if (x.status === 400) return R('PASS', 'Codes normalised to upper case (or validation error)', `HTTP 400 ${fmt(x)}`);
    const b = x.body || {}; const codes = [...(b.originDestinations || []).flatMap(o => [o.origin, o.destination]), ...Object.values(b.flightSegments || {}).flatMap(s => [s.origin, s.destination]), ...Object.values(b.journeys || {}).flatMap(j => [j.origin, j.destination])];
    const lower = codes.filter(v => v && v !== v.toUpperCase());
    return R(x.status === 200 && !lower.length ? 'PASS' : 'FAIL', 'Airport codes normalised to upper case everywhere in the response (or 400)', `${fmt(x)}; originDestinations ${JSON.stringify((b.originDestinations || []).map(o => ({ origin: o.origin, destination: o.destination })))}; lower-case code values: ${lower.length ? [...new Set(lower)].join(',') : 'none'}`);
  },
  67566: async (c) => {
    const rows = []; let illogical = 0, total = 0;
    for (const round of [1, 2]) {
      const av = await c.call('Availability', `R${round}_CAI-JED`, avBody('Amadeus', [['CAI', 'JED', D(4)]], paxOf(1)), 'Amadeus');
      if (av.status !== 200) { rows.push(`R${round} Availability ${fmt(av)}`); continue; }
      const sels = [];
      for (const j of journeysOf(av.body).filter(j => j.segs.length === 1).slice(0, 6)) { const b = candidates(j.segs[0], 1)[0]; if (!b) continue; const s = await c.call('SelectAvailability', `R${round}_${jName(j)}_${b.bookingCode}`, selBody('Amadeus', av.body, [{ jid: j.jid, sid: j.segs[0].sid, id: b.bookingClassId }]), 'Amadeus'); if (s.status === 200) sels.push(s); }
      const par = await Promise.all([...sels.map((s, i) => c.call('FareConfirm', `R${round}_parallel_${i + 1}`, fcBody('Amadeus', s.body), 'Amadeus')),
        ...[1, 2].map(i => c.call('Availability', `R${round}_NextPage_parallel_${i}`, { supplier: 'Amadeus', credentialsSelector: SEL, availabilityId: av.body.availabilityId, responseId: av.body.responseId, isDebug: false }, 'Amadeus'))]);
      for (const p of par) { total++; if (/Illogical conversation|93\|Session/i.test(JSON.stringify(p.body))) illogical++; }
      rows.push(`R${round}: ${sels.length} FareConfirm + 2 next-page in parallel → ${par.map(p => `${p.label.replace(/^R\d_/, '')} ${p.status}`).join(', ')}`);
    }
    return R(illogical ? 'FAIL' : total ? 'PASS' : 'INCONCLUSIVE', "Concurrent FareConfirm / next-page calls never fail with '93|Session|Illogical conversation'", `${total} concurrent calls, ${illogical} with 'Illogical conversation'. ${rows.join('; ')}`);
  },
  67567: (c) => flightTimes(c),
  67568: async (c) => {
    const day = D(10).slice(0, 10); const out = [];
    for (const [l, dt] of [['DateZ', `${day}T00:00:00Z`], ['DatePlus0200', `${day}T00:00:00+02:00`], ['DateMinus0500', `${day}T00:00:00-05:00`]]) {
      const x = await c.call('Availability', l, avBody('Amadeus', [['CAI', 'JED', dt]], paxOf(2, 0, 1), true), 'Amadeus');
      const days = x.status === 200 ? [...new Set(journeysOf(x.body).map(j => String(j.segs[0]?.seg.departureDateTime).slice(0, 10)))] : [];
      out.push({ l, x, days, ok: l === 'DateZ' ? x.status === 200 && days.every(d => d === day) && days.length > 0 : (x.status === 400 && /offset|UTC|yyyy/i.test(errText(x.body))) || (x.status === 200 && days.every(d => d === day)) });
    }
    return R(out.every(o => o.ok) ? 'PASS' : 'FAIL', `Flights on the requested calendar day (${day}); a time-zone offset is either rejected with 400 or returns the same day`, out.map(o => `${o.l} → ${fmt(o.x)}${o.days.length ? ' departure days ' + o.days.join(',') : ''}`).join('; '));
  },
  67569: async (c) => { // agreed: not a bug (supplier/bypass). Check: rejections are classified + readable, no bare '911 EC', no 5xx
    const rows = []; let priced = 0, rej = 0, unclassified = 0;
    for (const [o, d, dt] of [['LHR', 'JFK', D(10)], ['CAI', 'JFK', D(7)], ['CAI', 'DXB', D(6)], ['CAI', 'JED', D(4)]]) {
      const av = await c.call('Availability', `OW_${o}-${d}`, avBody('Amadeus', [[o, d, dt]], paxOf(1), true), 'Amadeus');
      if (av.status !== 200) { rows.push(`${o}-${d} Availability ${fmt(av)}`); continue; }
      for (const j of journeysOf(av.body).slice(0, 3)) {
        const r = await price(c, 'Amadeus', av.body, j, 1, 1); if (!r?.fc) { rows.push(`${jName(j)} Select ${r?.sel ? fmt(r.sel) : r?.reason}`); continue; }
        if (r.ok) { priced++; rows.push(`${r.tag} 200`); continue; }
        rej++; const t = errText(r.fc.body); if (r.fc.status >= 500 || !/NDC-INT-/.test(t) || /^\s*911\s*EC\s*$/i.test(t.split('|').pop())) unclassified++;
        rows.push(`${r.tag} ${fmt(r.fc)}`);
      }
    }
    return R(unclassified ? 'FAIL' : priced + rej ? 'PASS' : 'INCONCLUSIVE', "Agreed (closed as not a bug): supplier rejections are allowed but must carry a classified NDC-INT code and readable text (no bare '911 EC', no 5xx)", `${priced} priced, ${rej} rejected, ${unclassified} unclassified. ${rows.join('; ')}`);
  },
  67570: (c) => fcPriceCompare(c, 'time'),
  67571: (c) => fcPriceCompare(c, 'operating'),
  67572: async (c) => {
    const pax = paxOf(2, 0, 1);
    const A = await c.call('Availability', 'SearchA', avBody('Amadeus', [['CAI', 'DXB', D(10)]], pax), 'Amadeus');
    const B = await c.call('Availability', 'SearchB', avBody('Amadeus', [['CAI', 'DXB', D(10)]], pax), 'Amadeus');
    if (A.status !== 200 || B.status !== 200) return R('INCONCLUSIVE', '', `SearchA ${fmt(A)}; SearchB ${fmt(B)}`);
    let ctl = null; for (const j of journeysOf(B.body).filter(j => j.segs.length === 1).slice(0, 4)) { ctl = await price(c, 'Amadeus', B.body, j, 2, 2); if (ctl?.ok) break; }
    if (!ctl?.sel || ctl.sel.status !== 200) return R('INCONCLUSIVE', '', 'no SelectAvailability succeeded on search B');
    const x1 = await c.call('FareConfirm', 'ResponseIdOfSearchA', { supplier: 'Amadeus', credentialsSelector: SEL, ResponseId: A.body.responseId, selectedOfferId: ctl.sel.body.offerId }, 'Amadeus');
    const x2 = await c.call('FareConfirm', 'NoResponseId', { supplier: 'Amadeus', credentialsSelector: SEL, selectedOfferId: ctl.sel.body.offerId }, 'Amadeus');
    const ok = x1.status === 400 && x2.status === 400;
    return R(ok ? 'PASS' : 'FAIL', "HTTP 400 'ResponseId does not match the selected offer' / 'ResponseId must be provided'", `Control (search B ids) → ${ctl.fc ? fmt(ctl.fc) : 'n/a'}; ResponseId of search A + offer of B → ${fmt(x1)}; no ResponseId → ${fmt(x2)}`);
  },
  67573: async (c) => { // agreed: not a bug, no airport-code validation will be added -> PASS unless 5xx
    const pax = paxOf(2, 0, 1);
    const a = await c.call('Availability', 'Origin_XXX', avBody('Amadeus', [['XXX', 'JED', D(10)]], pax, true), 'Amadeus');
    const b = await c.call('Availability', 'Destination_QQQ', avBody('Amadeus', [['CAI', 'QQQ', D(10)]], pax, true), 'Amadeus');
    const ok = a.status && a.status < 500 && b.status && b.status < 500;
    return R(ok ? 'PASS' : 'FAIL', 'Agreed (closed as not a bug): no airport-code validation; only a 5xx/crash would be a failure', `origin XXX → ${fmt(a)}${a.status === 200 ? ` pageNumber ${a.body?.pageNumber}, journeys ${journeysOf(a.body).length}` : ''}; destination QQQ → ${fmt(b)}`);
  },
  67574: async (c) => {
    const pax = paxOf(2, 0, 1);
    const A = await c.call('Availability', 'SearchA', avBody('Amadeus', [['CAI', 'JED', D(10)]], pax), 'Amadeus');
    const B = await c.call('Availability', 'SearchB', avBody('Amadeus', [['CAI', 'JED', D(10)]], pax), 'Amadeus');
    if (A.status !== 200 || B.status !== 200) return R('INCONCLUSIVE', '', `SearchA ${fmt(A)}; SearchB ${fmt(B)}`);
    const x = await c.call('Availability', 'NextPage_AvailabilityIdA_ResponseIdB', { supplier: 'Amadeus', credentialsSelector: SEL, availabilityId: A.body.availabilityId, responseId: B.body.responseId, isDebug: false }, 'Amadeus');
    const ctl = await c.call('Availability', 'NextPage_Control_SearchB', { supplier: 'Amadeus', credentialsSelector: SEL, availabilityId: B.body.availabilityId, responseId: B.body.responseId, isDebug: false }, 'Amadeus');
    return R([400, 404].includes(x.status) ? 'PASS' : 'FAIL', 'HTTP 400/404: responseId does not belong to availabilityId (control next page 200)', `availabilityId A + responseId B → ${fmt(x)}; control (B's own ids, hasMoreResults ${B.body.hasMoreResults}) → ${fmt(ctl)}`);
  },
  67575: (c) => seatMap(c, 'Amadeus'),
  67577: (c) => selectNegatives(c, 'Amadeus'),
  67578: async (c) => {
    const runs = [];
    for (let i = 1; i <= 3; i++) { const x = await c.call('Availability', `RT_LHR-JFK_run${i}`, avBody('Amadeus', [['LHR', 'JFK', D(10)], ['JFK', 'LHR', D(17)]], paxOf(1), true), 'Amadeus'); const legs = (x.body?.originDestinations || []).map(o => (o.journeys || []).length); runs.push({ i, x, legs, ok: (x.status === 200 && legs.length === 2 && legs.every(n => n > 0)) || (x.status >= 400 && x.status < 500 && !!x.body?.ErrorCode) }); }
    return R(runs.every(r => r.ok) ? 'PASS' : 'FAIL', 'A supplier failure/timeout is surfaced as a classified error; an empty 200 only when Amadeus really has no flights', runs.map(r => `run ${r.i} → ${fmt(r.x)} ${r.x.ms} ms, journeys per leg [${r.legs}]`).join('; '));
  },
  68238: (c) => codeshare(c, 'Amadeus', [['CAI', 'JED', D(4)], ['CAI', 'DXB', D(10)]], 'marketing'),
  68388: (c) => flightTimes(c),
  // ---------------- #67726 SabreAtpco ----------------
  67879: async (c) => { // agreed: 409 NO COMBINABLE FARES / NO FARE FOR CLASS USED is supplier fare validation (closure approved) -> FAIL only on 5xx/unclassified
    const av = await c.call('Availability', 'CAI-DXB', avBody('SabreAtpco', [['CAI', 'DXB', D(10)]], paxOf(1)), 'SabreAtpco');
    if (av.status !== 200) return R('FAIL', 'Availability 200', `Availability ${fmt(av)}`);
    const rows = []; let priced = 0, rej = 0, bad = 0;
    for (const j of journeysOf(av.body).slice(0, 5)) { const r = await price(c, 'SabreAtpco', av.body, j, 1, 1); if (!r?.fc) { rows.push(`${jName(j)} Select ${r?.sel ? fmt(r.sel) : r?.reason}`); continue; } if (r.ok) priced++; else { rej++; if (r.fc.status >= 500 || !errText(r.fc.body)) bad++; } rows.push(`${r.tag} ${fmt(r.fc)}`); }
    return R(bad ? 'FAIL' : priced + rej ? 'PASS' : 'INCONCLUSIVE', "Agreed (closure approved): FareConfirm may reject with 409 'NO COMBINABLE FARES / NO FARE FOR CLASS USED' (supplier fare validation); only 5xx/unreadable errors fail", `${priced} priced, ${rej} rejected by the supplier, ${bad} unclassified. ${rows.join('; ')}`);
  },
  67883: async (c) => {
    const x = await c.call('Availability', '9999-12-31', avBody('SabreAtpco', [['CAI', 'JED', '9999-12-31T00:00:00Z']], paxOf(2, 0, 1)), 'SabreAtpco');
    return R(x.status && x.status < 500 ? 'PASS' : 'FAIL', 'No HTTP 500 for 9999-12-31 (empty page or validation error); known limitation accepted: Sabre ignores the year', `9999-12-31 → ${fmt(x)}${x.status === 200 ? `, journeys ${journeysOf(x.body).length}, first departure ${journeysOf(x.body)[0]?.segs[0]?.seg.departureDateTime || '-'}` : ''}`);
  },
  67884: async (c) => {
    const av = await c.call('Availability', 'CAI-DXB', avBody('SabreAtpco', [['CAI', 'DXB', D(10)]], paxOf(1)), 'SabreAtpco');
    if (av.status !== 200) return R('INCONCLUSIVE', '', `Availability ${fmt(av)}`);
    const js = journeysOf(av.body).filter(j => j.segs.length === 1);
    const j = js.find(x => x.segs[0].classes.some(b => /FIRST/i.test(b.cabin))) || js[0];
    if (!j) return R('INCONCLUSIVE', '', 'no direct journey');
    const byCabin = {}; for (const b of j.segs[0].classes.filter(b => (b.seatsAvailable ?? 9) >= 1)) byCabin[b.cabin] ||= []; for (const b of j.segs[0].classes) if (byCabin[b.cabin] && byCabin[b.cabin].length < 2 && (b.seatsAvailable ?? 9) >= 1) byCabin[b.cabin].push(b);
    const rows = []; let n = 0, bad = 0;
    for (const [cabin, list] of Object.entries(byCabin)) for (const b of list) {
      const r = await price(c, 'SabreAtpco', av.body, j, 1, 1, () => [b]); if (!r?.ok) { rows.push(`${jName(j)} ${b.bookingCode} (${cabin}) not priced: ${r?.fc ? fmt(r.fc) : r?.sel ? fmt(r.sel) : ''}`); continue; }
      n++; const fcCab = r.fc.body.selectedOffer?.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.cabinCode; const ok = String(fcCab).toUpperCase() === String(cabin).toUpperCase(); if (!ok) bad++;
      rows.push(`${jName(j)} ${b.bookingCode}: Availability ${cabin} / FareConfirm ${fcCab} ${ok ? '✓' : '✗'} (${r.fc.cid})`);
    }
    return R(bad ? 'FAIL' : n ? 'PASS' : 'INCONCLUSIVE', 'FareConfirm cabin equals the Availability cabin for the same booking class (F/A = FIRST)', `${n} priced, ${bad} mismatched: ${rows.join('; ')}`);
  },
  67888: async (c) => { // light check only (agreed: Host TA limit after ~165 searches is supplier behaviour; full exhaustion not run on shared staging)
    const out = [];
    for (let i = 1; i <= 3; i++) { await sleep(3000); const x = await c.call('Availability', `isDebug_run${i}`, avBody('SabreAtpco', [['CAI', 'DXB', D(11)]], paxOf(1), true), 'SabreAtpco'); const t = JSON.stringify(x.body || '');
      out.push({ i, x, create: (t.match(/SessionCreateRQ<\/eb:Action>|<eb:Action>SessionCreateRQ/g) || []).length, close: (t.match(/SessionCloseRQ/g) || []).length, conv: [...new Set((t.match(/ConversationId>([^<]+)</g) || []))].length, limit: /limit of Host TAs/i.test(t), journeys: journeysOf(x.body).length }); }
    const ok = out.every(o => o.x.status === 200 && !o.limit);
    return R(ok ? 'PASS' : 'FAIL', 'Light check (3 paced searches): no "limit of Host TAs" error. Session-per-search is agreed supplier behaviour (closure approved); full ~165-search exhaustion deliberately not run on shared staging',
      out.map(o => `run ${o.i} → ${fmt(o.x)} journeys ${o.journeys}, SessionCreateRQ ${o.create}, SessionCloseRQ ${o.close}, ConversationIds ${o.conv}`).join('; '));
  },
  67889: (c) => seatMap(c, 'SabreAtpco'),
  67890: async (c) => {
    const x = await c.call('Availability', 'CAI-DXB_5ADT', avBody('SabreAtpco', [['CAI', 'DXB', D(10)]], paxOf(5)), 'SabreAtpco');
    if (x.status !== 200) return R('INCONCLUSIVE', '', `Availability ${fmt(x)}`);
    const cls = journeysOf(x.body).flatMap(j => j.segs.flatMap(s => s.classes.map(b => ({ j: jName(j), ...b }))));
    const low = cls.filter(b => b.seatsAvailable != null && b.seatsAvailable < 5);
    return R(low.length ? 'FAIL' : cls.length ? 'PASS' : 'INCONCLUSIVE', 'Every booking class offered for 5 ADT has at least 5 seats', `${fmt(x)}: ${journeysOf(x.body).length} journeys, ${cls.length} classes, ${low.length} with fewer than 5 seats${low.length ? ': ' + low.slice(0, 8).map(b => `${b.j} ${b.bookingCode}=${b.seatsAvailable}`).join(', ') : ''}`);
  },
  67891: (c) => selectNegatives(c, 'SabreAtpco'),
  // #67887 (parent #69732, Resolved/Fixed 2026-12-05). Original expectation: operatingCarrierCode + operatingFlightNumber on EVERY
  // Availability segment (= marketing values for own metal). Comments: own metal fixed 11-18; Sabre (12-02) says AirAvail returns
  // only the operating carrier for codeshares (number available via Air Schedule Availability / BFM); decision keep-as-is vs Air Schedule.
  67887: async (c) => {
    const rows = [], all = []; let schedInfo = '';
    for (const [o, d, dt, dbg] of [['LHR', 'JFK', D(10), false], ['CAI', 'DXB', D(14), true]]) {
      const x = await c.call('Availability', `${o}-${d}${dbg ? '_isDebug' : ''}`, avBody('SabreAtpco', [[o, d, dt]], paxOf(1), dbg), 'SabreAtpco');
      if (x.status !== 200) { rows.push(`${o}-${d} ${fmt(x)}`); continue; }
      const segs = Object.values(x.body.flightSegments || {});
      const own = segs.filter(s => s.operatingCarrierCode && s.operatingCarrierCode === s.marketingCarrierCode);
      const cs = segs.filter(s => s.operatingCarrierCode && s.operatingCarrierCode !== s.marketingCarrierCode);
      const noCarrier = segs.filter(s => !s.operatingCarrierCode);
      const nn = (l) => l.filter(s => s.operatingFlightNumber == null || s.operatingFlightNumber === '');
      all.push(...segs.map(s => ({ ...s, route: `${o}-${d}`, cid: x.cid })));
      rows.push(`${o}-${d} ${dt.slice(0, 10)} ${fmt(x)}: ${segs.length} segments – own metal ${own.length} (operatingFlightNumber null ${nn(own).length}), codeshare ${cs.length} (operatingFlightNumber null ${nn(cs).length}), operatingCarrierCode null ${noCarrier.length}` +
        `. Codeshare sample: ${cs.slice(0, 5).map(s => `${flightOf(s)} op ${s.operatingCarrierCode}${s.operatingFlightNumber ?? '/null'}`).join(', ') || '-'}` + (noCarrier.length ? `; no operating carrier: ${noCarrier.slice(0, 4).map(flightOf).join(', ')}` : ''));
      if (dbg) { const t = JSON.stringify(x.body); const opTags = t.match(/<OperatingAirline[^>]*>/g) || [];
        schedInfo = `isDebug supplier XML: ${opTags.length} <OperatingAirline> tags, ${opTags.filter(g => /FlightNumber=/.test(g)).length} with FlightNumber; Air Schedule call present: ${/AirSchedule|ScheduleAvail|OTA_AirScheduleLLSRQ/i.test(t) ? 'yes' : 'no'}`; }
      if (o === 'CAI') { // edge case from the bug text: does FareConfirm fill in the codeshare operating number?
        for (const j of journeysOf(x.body).filter(j => j.segs.length === 1 && j.segs[0].seg.operatingCarrierCode && j.segs[0].seg.operatingCarrierCode !== j.segs[0].seg.marketingCarrierCode).slice(0, 2)) {
          const r = await price(c, 'SabreAtpco', x.body, j, 1, 1); const f = r?.ok ? fcSeg(r.fc.body, j.segs[0].seg) : null;
          rows.push(`FareConfirm ${jName(j)}: ${r?.ok ? `HTTP 200, operating ${f?.operatingCarrierCode}/${f?.operatingFlightNumber} (${r.fc.cid})` : r?.fc ? fmt(r.fc) : r?.sel ? 'Select ' + fmt(r.sel) : r?.reason}`);
        }
      }
    }
    const bad = all.filter(s => !s.operatingCarrierCode || s.operatingFlightNumber == null || s.operatingFlightNumber === '');
    return R(!all.length ? 'INCONCLUSIVE' : bad.length ? 'FAIL' : 'PASS', 'operatingCarrierCode and operatingFlightNumber populated on every Availability segment (equal to marketing values for own metal)',
      `${all.length - bad.length}/${all.length} segments complete, ${bad.length} missing operating data. ${rows.join('; ')}. ${schedInfo}`);
  },
};
const STORY = (id) => +id === 67887 ? 69732 : [67879, 67883, 67884, 67888, 67889, 67890, 67891].includes(+id) ? 67726 : 64106;

(async () => {
  const ids = (ONLY.length ? ONLY : Object.keys(TESTS)).map(String);
  const sumFile = path.join(OUT, 'retest_results.json');
  const prev = fs.existsSync(sumFile) ? JSON.parse(fs.readFileSync(sumFile, 'utf8')) : { results: {} };
  const runQueue = async (list) => { for (const id of list) {
    const ctx = new Ctx(id); const t = Date.now(); let res;
    try { res = await TESTS[id](ctx); } catch (e) { res = R('INCONCLUSIVE', '', 'runner error: ' + e.message); }
    res = { bug: +id, story: STORY(id), ...res, durationSec: Math.round((Date.now() - t) / 1000), calls: ctx.calls, host: BASE, ranAtUtc: new Date(t).toISOString() };
    prev.results[id] = scrub(res); fs.writeFileSync(sumFile, JSON.stringify(prev, null, 1));
    console.log(`#${id} ${res.result.padEnd(12)} ${res.calls.length} calls ${res.durationSec}s | ${scrubStr(res.actual).slice(0, 300)}`);
  } };
  await Promise.all([runQueue(ids.filter(i => STORY(i) === 64106)), runQueue(ids.filter(i => STORY(i) !== 64106))]); // Amadeus and Sabre queues in parallel; Sabre paced
})();
