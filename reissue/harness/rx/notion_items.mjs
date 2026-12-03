// Build the masked bug/question items (2 SPEC + INFERRED + BLOCKED) from results + exported evidence.
// Output: reissue/reports/riyadhair_ne7_bug_items.json (Notion fields + compact developer payloads). Every string passes maskText().
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { L, st, EV_DIR, WS } from './cfg.mjs';
const TC = process.argv[2];
const OUT = path.join(WS, 'reports', 'riyadhair_ne7_bug_items.json');
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };
const prevBy = Object.fromEntries(prev.items.map(i => [i.caseId, i]));

// ---- catalogue (suite) + edge doc ----
const cat = {};
for (const f of fs.readdirSync(TC).filter(f => f.endsWith('.xlsx.txt'))) for (const line of fs.readFileSync(path.join(TC, f), 'utf8').split('\n')) {
  const c = line.split(' | '); if (/^(TC|FLOW)-/.test(c[0])) cat[c[0].trim()] = { title: c[5], steps: c[10], expected: c[11], spec: c[12], notes: c[13], folder: f.split('__')[0] };
}
// Markdown catalogue files with the .xlsx columns (TC-LIFE).
for (const line of fs.readFileSync(path.join(WS, 'TestCases', 'Integration', 'Lifecycle_Seat_Ancillary_Reissue.md'), 'utf8').split('\n')) {
  const c = line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(' | '); if (/^TC-LIFE-/.test(c[0])) cat[c[0].trim()] = { title: c[5], steps: c[10], expected: c[11], spec: c[12], notes: c[13], folder: 'Integration (TC-LIFE)' };
}
for (const line of fs.readFileSync(path.join(WS, 'TestCases', 'RiyadhAir_Edge', 'RX-EDGE_cases.md'), 'utf8').split('\n')) {
  const m = line.match(/^\| (RX-EDGE-[A-Z0-9-]+) \| (.*)$/); if (!m) continue; const c = m[2].split(' | ');
  cat[m[1]] = c.length >= 4 ? { title: c[1], steps: `Booking ${c[0]}. ${c[1]}`, expected: c[2], booking: c[0], spec: 'QC edge case', notes: 'Source: INFERRED (QC-authored edge case)', folder: 'RiyadhAir_Edge' } : { title: c[0], steps: c[0], expected: c[1], spec: 'QC edge case', notes: 'Source: INFERRED (QC-authored edge case)', folder: 'RiyadhAir_Edge' };
}

// ---- per-item metadata (title / severity / type / step) ----
const META = {
  'TC-ELIG-SEC-04': ['[Eligibility] Booking made under the KSA selector is reported changeable when queried with the UAE selector', 'High', 'Security', 'Eligibility'],
  'TC-REISSUE-REG-03': ['[Book flow] Void of a never-reissued ticket reports "Refunded" and Retrieve returns 409 hold-expired instead of the voided tickets', 'Medium', 'Functional', 'Book flow'],
  'TC-RESHOP-BIZ-06': ['[Reshop] modifyPrice taxesAndFees are not the negated original ticket taxes (only K7 is returned)', 'Medium', 'Pricing / Money', 'Reshop'],
  'TC-RESHOP-BIZ-09': ['[Reshop] Reshop fare for the same flight and family is higher than the V2 Search fare (433.55 vs 394.45 SAR)', 'Medium', 'Pricing / Money', 'Reshop'],
  'TC-ELIG-VAL-04': ['[Eligibility] Request without gdsPNR is accepted with HTTP 200 instead of 400', 'Low', 'Validation / Error', 'Eligibility'],
  'TC-RESHOP-VAL-07': ['[Reshop] Request without gdsPNR is accepted with HTTP 200 instead of 400', 'Low', 'Validation / Error', 'Reshop'],
  'TC-EXCHANGE-BND-02': ['[Second reissue] A 6th Reshop on a PNR exchanged 5 times still returns offers (no maximum-exchange limit)', 'Medium', 'Functional', 'Second reissue'],
  'TC-EXCHANGE-INT-02': ['[Retrieve after reissue] Void of a reissued ticket reports "Refunded" and Retrieve returns 409 hold-expired', 'Medium', 'Functional', 'Retrieve after reissue'],
  'FLOW-V2-RI-07': ['[Retrieve after reissue] Reissue then Void flow: the final Retrieve does not show the voided tickets', 'Medium', 'Functional', 'Retrieve after reissue'],
  'RX-EDGE-RT-01': ['[Reshop] Round trip: outbound-only change is rejected 409 "more than one journey ... cannot be changed yet"', 'Medium', 'Functional', 'Reshop'],
  'RX-EDGE-RT-02': ['[Reshop] Round trip: inbound-only change is rejected 409 "more than one journey ... cannot be changed yet"', 'Medium', 'Functional', 'Reshop'],
  'RX-EDGE-MC-01': ['[Reshop] Multi-city: leg-2-only change is rejected 409 "more than one journey ... cannot be changed yet"', 'Medium', 'Functional', 'Reshop'],
  'RX-EDGE-MC-03': ['[Reshop] Multi-city: leg-1-only change is rejected 409 "more than one journey ... cannot be changed yet"', 'Medium', 'Functional', 'Reshop'],
  'RX-EDGE-CONN-04': ['[Reshop] Reshop accepts a single segment (RUH-CAI) of a connecting journey and returns offers', 'Low', 'Validation / Error', 'Reshop'],
  'RX-EDGE-FARE-03': ['[Exchange] Exchange total (1160 SAR) differs from the Reprice quote (920 SAR) on a Business to Economy downgrade', 'High', 'Pricing / Money', 'Exchange'],
  'TC-REISSUE-BIZ-10': ['[Exchange] Reissue keeps meal and baggage but turns the seat into a seat-less "Seat" ancillary (unblocked by TC-LIFE-05)', 'Medium', 'Functional', 'Exchange'],
  'TC-REISSUE-BIZ-11': ['[Exchange] RESOLVED (PASS): seat and ancillary value carried over in the reissue amount; totals reconcile (unblocked by TC-LIFE-05)', 'Low', 'Pricing / Money', 'Exchange'],
  'TC-LIFE-03': ['[Retrieve after reissue] Seat bought before Book loses its seat number after the reissue (kept only as a paid "Seat" ancillary; seat EMD becomes 0% refund)', 'Medium', 'Response field', 'Retrieve after reissue'],
  'TC-LIFE-05': ['[Retrieve after reissue] Seat + baggage + meal booking: after the reissue baggage and meal are carried, but the seat has no seat number (only a "Seat" ancillary)', 'Medium', 'Response field', 'Retrieve after reissue'],
  'TC-LIFE-06': ['[Retrieve after reissue] BLOCKED: SeatMap after a reissue (SeatAfterHold) returns 409 OperationNotSupported "RiyadhAir does not exists"; no post-order ancillary call', 'Low', 'Functional', 'Retrieve after reissue'],
  'TC-LIFE-07': ['[Book flow] BLOCKED: a seat cannot be added after the order (SeatAfterHold returns 409 OperationNotSupported "RiyadhAir does not exists")', 'Low', 'Functional', 'Book flow'],
  'TC-RESHOP-BIZ-10': ['[Reshop] BLOCKED: no equal-fare offer on D+37 to test the zero-difference Reshop', 'Low', 'Pricing / Money', 'Reshop'],
  'TC-RESHOP-NEG-04': ['[Reshop] BLOCKED: Reshop on a partly flown ticket needs a partly flown booking', 'Low', 'Functional', 'Reshop'],
  'FLOW-V2-RI-09': ['[Book flow] BLOCKED: AegeanV21 date-change flow is outside the RiyadhAir-only run', 'Low', 'Functional', 'Book flow'],
  'FLOW-V2-RI-10': ['[Book flow] BLOCKED: Ajet date-change flow is outside the RiyadhAir-only run', 'Low', 'Functional', 'Book flow'],
  'RX-EDGE-RT-04': ['[Reshop] BLOCKED: outbound-after-inbound check cannot be reached (every round-trip Reshop is rejected first)', 'Low', 'Validation / Error', 'Reshop'],
};
const SPEC = new Set(['TC-ELIG-SEC-04', 'TC-REISSUE-REG-03']);
const isInf = (id, r) => id.startsWith('RX-EDGE') || r.inferredFail || /Source:\s*INFERRED/.test(cat[id]?.notes || '');

// ---- payload compaction (valid JSON, <= ~1900 chars per block) ----
const LIMIT = 1900;
function shorten(v, depth, arrN, mapN) {
  if (typeof v === 'string') return /^<(\?xml|IATA_|ns\d?:)/.test(v) || v.length > 400 && /<\w/.test(v) ? `<raw supplier XML, ${v.length} chars, masked; see the local evidence file>` : v.length > 90 ? v.slice(0, 40) + `...(${v.length} chars)` : v;
  if (Array.isArray(v)) { const a = v.slice(0, arrN).map(x => shorten(x, depth - 1, arrN, mapN)); if (v.length > arrN) a.push(`...(+${v.length - arrN} more)`); return depth <= 0 ? `[array of ${v.length}]` : a; }
  if (v && typeof v === 'object') { if (depth <= 0) return `{object with ${Object.keys(v).length} keys}`; const ks = Object.keys(v); const big = ks.length > 12 && ks.every(k => /^[0-9a-f-]{20,}|^[A-Z0-9_-]{8,}$/i.test(k)); const o = {}; for (const k of (big ? ks.slice(0, mapN) : ks)) o[k] = shorten(v[k], depth - 1, arrN, mapN); if (big) o['...'] = `+${ks.length - mapN} more`; return o; }
  return v;
}
const segList = (b) => Object.values(b?.flightSegments || {}).map(s => `${s.origin}-${s.destination} ${s.departureDateTime} ${s.marketingCarrierCode}${s.marketingFlightNumber ?? ''}`);
const tks = (b) => Object.entries(b?.tickets || {}).map(([k, t]) => ({ ticket: k.startsWith('<') ? k : '<ticket>', ticketStatus: t?.ticketStatus ?? t?.status }));
function focus(ep, status, b) {
  if (!b || typeof b !== 'object' || status >= 400 || /Eligibility|Void/.test(ep)) return b;
  if (/Reshop|Search/.test(ep)) return { responseId: b.responseId, offersCount: b.offers?.length, offers: (b.offers || []).slice(0, 2).map(o => ({ offerId: o.offerId, cabin: o.passengerFareBreakdown?.[0]?.segmentDetails?.[0]?.cabinCode, journeys: (o.offerJourneys || []).map(j => b.journeys?.[j]).filter(Boolean).map(j => `${j.origin}-${j.destination} stops ${j.numberOfStops}`), priceDetails: o.priceDetails ? { totalAmount: o.priceDetails.totalAmount, totalBaseAmount: o.priceDetails.totalBaseAmount, totalTaxAmount: o.priceDetails.totalTaxAmount } : undefined, modifyPrice: o.modifyPrice })), note: 'focused view: first 2 offers; full body in the local evidence file' };
  if (/Reprice/.test(ep)) return { responseId: b.responseId, selectedOffer: { offerId: b.selectedOffer?.offerId, modifyPrice: b.selectedOffer?.modifyPrice } };
  const ex = (x) => ({ passengersSelectedSeats: x.passengersSelectedSeats, passengersSelectedAncillaries: x.passengersSelectedAncillaries, emdTickets: x.emdTickets ? Object.values(x.emdTickets).flat().map(e => ({ emd: '<ticket>', ticketStatus: e.ticketStatus, serviceCode: e.serviceCode, segmentRefIds: e.segmentRefIds })) : undefined });
  if (/Exchange/.test(ep)) return { pnr: b.pnr, gdsPNR: b.gdsPNR, bookingToken: b.bookingToken, selectedOffer: { offerId: b.selectedOffer?.offerId, modifyPrice: b.selectedOffer?.modifyPrice }, tickets: tks(b), flightSegments: segList(b), ...ex(b) };
  if (/Retrieve|Book/.test(ep)) return { pnr: b.pnr, gdsPNR: b.gdsPNR, bookingStatus: b.bookingStatus, flightSegments: segList(b), tickets: tks(b), ...ex(b), note: 'focused view; full body in the local evidence file' };
  if (/FareCheck/.test(ep)) { const p = b.selectedOffer?.priceDetails || {}; return { responseId: b.responseId, selectedOfferId: b.selectedOffer?.offerId, flightSegments: segList(b), priceDetails: { totalAmount: p.totalAmount, totalBaseAmount: p.totalBaseAmount, totalTaxAmount: p.totalTaxAmount, totalSelectedSeatsAmount: p.totalSelectedSeatsAmount, totalAncillariesAmount: p.totalAncillariesAmount, totalSelectedSeats: p.totalSelectedSeats, totalPassengersAncillaries: (p.totalPassengersAncillaries || []).map(a => `${a.serviceCode} ${a.amount?.amount} ${a.amount?.currency}`) }, note: 'focused view; full body in the local evidence file' }; }
  if (/SeatMap/.test(ep)) return { responseId: b.responseId, isFareCheckRequired: b.isFareCheckRequired, flightSegments: segList(b), seatMaps: Object.fromEntries(Object.entries(b.seatMapDetails || {}).map(([k, m]) => { const cells = (m.rows || []).flatMap(r => r.cells || []).filter(c => c.cellCategory === 'Seat'); const av = {}; for (const c of cells) av[c.cellDetails?.cellAvailability] = (av[c.cellDetails?.cellAvailability] || 0) + 1; return [k, { seats: cells.length, byAvailability: av }]; })), note: 'focused view: seat counts per segment; full map in the local evidence file' };
  if (/GetAncillary/.test(ep)) return { responseId: b.responseId, offerId: b.offerId, isFareCheckRequired: b.isFareCheckRequired, segments: Object.fromEntries(Object.entries(b.segmentsAncillariesDetails || {}).map(([k, v]) => [k, v.map(d => `${d.ancillaryCategory}:${d.serviceCode} ${d.price?.amount} ${d.price?.currency}`).slice(0, 4).concat(v.length > 4 ? [`+${v.length - 4} more`] : [])])), journeys: Object.fromEntries(Object.entries(b.journeysAncillariesDetails || {}).map(([k, v]) => [k, v.map(d => `${d.ancillaryCategory}:${d.serviceCode || String(d.code).split('#')[0]} ${d.price?.amount} ${d.price?.currency}`).slice(0, 4).concat(v.length > 4 ? [`+${v.length - 4} more`] : [])])), note: 'focused view; full body in the local evidence file' };
  return b;
}
function block(obj) {
  for (const [d, a, m] of [[12, 3, 3], [10, 2, 2], [8, 2, 2], [6, 1, 1], [5, 1, 1], [4, 1, 1], [3, 1, 1]]) { const s = L.maskText(JSON.stringify(shorten(obj, d, a, m), null, 1)); if (s.length <= LIMIT) return s; }
  const s = L.maskText(JSON.stringify(shorten(obj, 3, 1, 1))); return s.length <= LIMIT ? s : s.slice(0, LIMIT - 60) + ' ...(truncated; see the local evidence file)';
}
const errCode = (b) => b && typeof b === 'object' ? (b.ErrorCode ?? b.errorCode ?? b.code ?? (b.errors ? 'validation errors' : '')) : '';
const ctx = (b) => { const c = b?.Context ?? b?.context; return c ? c.map(x => `${x.Name ?? x.name}: ${x.Value ?? x.value}`).join('; ').slice(0, 220) : (b?.ErrorMessage ?? ''); };

// ---- build items ----
const results = Object.values(st.results);
const pick = results.filter(r => SPEC.has(r.id) || r.status === 'BLOCKED' || (r.status === 'FAIL' && isInf(r.id, r)) || (r.status === 'PASS' && prevBy[r.id]?.rxqc)); // PASS rows already in Notion stay listed as RESOLVED
const byPnr = Object.fromEntries(Object.values(st.bookings).map(b => [b.pnr, b]));
const items = [];
for (const r of pick.sort((a, b) => (SPEC.has(b.id) - SPEC.has(a.id)) || (a.status === 'BLOCKED') - (b.status === 'BLOCKED') || a.id.localeCompare(b.id))) {
  const cls = r.status === 'PASS' ? 'RESOLVED' : SPEC.has(r.id) ? 'SPEC' : r.status === 'BLOCKED' ? 'BLOCKED' : 'INFERRED';
  const dir = path.join(EV_DIR, r.id); const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : [];
  const calls = [];
  for (const f of files.filter(f => f.endsWith('_request.json'))) {
    const base = f.replace(/_request\.json$/, ''); const ep = base.replace(/^\d+_/, '').replace('_', '/');
    const req = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); const resp = JSON.parse(fs.readFileSync(path.join(dir, base + '_response.json'), 'utf8'));
    calls.push({ endpoint: `POST api/v2/${ep}`, status: resp.status, cid: resp.correlationId, errorCode: errCode(resp.body), context: L.maskText(ctx(resp.body)), files: [`reissue/evidence/riyadhair-ne7/${r.id}/${f}`, `reissue/evidence/riyadhair-ne7/${r.id}/${base}_response.json`], req: block(req), res: block(focus(ep, resp.status, resp.body)) });
  }
  const pnr = calls.map(c => { try { return JSON.parse(c.req).pnr; } catch { return null; } }).find(p => /^[A-Z0-9]{6}$/.test(p || '')) || '';
  const AT_TEST = { 'RX-EDGE-CONN-04': '; at test time JED-CAI via RUH (connecting, D+35) after RX-EDGE-CONN-03 (Exchange a329b019-52ef-4820-9820-a2ce4f6be1e4)', 'RX-EDGE-FARE-03': '; at test time Business, RUH-JED D+37, after the Economy -> Business upgrade (Exchange 7b74eecc-7de8-402c-8dc0-18a6947b6502)' };
  for (const x of calls) if (/Retrieve/.test(x.endpoint) && calls.some(y => /Exchange/.test(y.endpoint))) x.endpoint += ' (final Retrieve, after the Exchange)';
  const bkg = byPnr[pnr]; const route = bkg ? `${bkg.routeType}: ${bkg.itinerary} (booked), ${Object.entries(bkg.pax).filter(([, v]) => v).map(([k, v]) => v + ' ' + k).join(' + ')}, ${bkg.cabin}${AT_TEST[r.id] || ''}` :(r.id.startsWith('FLOW-V2-RI-09') || r.id.startsWith('FLOW-V2-RI-10') ? 'n/a (other supplier)' : 'n/a (no booking used)');
  const [title, severity, type, step] = META[r.id] || [`[Reshop] ${r.id}`, 'Low', 'Functional', 'Reshop'];
  const c = cat[r.id] || {}; const tag = `[Env: ne7] [${cls}]`; const tagSpec = '[Env: ne7]';
  const head = cls === 'SPEC' ? tagSpec : cls === 'RESOLVED' ? '[Env: ne7] [BLOCKED] [UNBLOCKED 2026-12-02: PASS]' : tag;
  const sm = (c.notes || '').match(/Source:\s*([A-Z][A-Z-]+)(?:\s+(\d{4}-\d{2}-\d{2}))?/); const src = sm ? `Source: ${sm[1]}${sm[2] ? ' ' + sm[2] : ''}${/question for the user/.test(c.notes) ? ' (case note: a FAIL is a question for the user, not a defect)' : ''}` : '';
  const stepsTxt = [head, `Test case: ${r.id} (${c.folder || ''}${src ? '; ' + src : ''}).`, `Route/itinerary: ${route}${pnr ? `; PNR ${pnr}` : ''}.`,
    ...(calls.length ? calls.map((x, i) => `${i + 1}. ${x.endpoint}`) : [`Case steps: ${String(c.steps || '').slice(0, 500)}`]), `Payloads: see the page body (masked JSON) and reissue/evidence/riyadhair-ne7/${r.id}/.`].join('\n');
  const actualTxt = [head, `Test case: ${r.id}. Route/itinerary: ${route}.`,
    // Long chains (> 6 calls): list the non-200 calls in full and the 200 calls on one line (all ids stay in the page body).
    ...(!calls.length ? ['No request was sent for this case (HTTP n/a, ErrorCode n/a, Correlation ID n/a).']
      : calls.length <= 6 ? calls.map(x => `${x.endpoint}: HTTP ${x.status}${x.errorCode ? `, ErrorCode ${x.errorCode}` : ', no ErrorCode'}${x.context ? ` (${x.context})` : ''}; Correlation ID ${x.cid}`)
      : [...calls.filter(x => x.status !== 200).map(x => `${x.endpoint}: HTTP ${x.status}${x.errorCode ? `, ErrorCode ${x.errorCode}` : ''}${x.context ? ` (${x.context})` : ''}; Correlation ID ${x.cid}`),
         `HTTP 200, no ErrorCode: ${calls.filter(x => x.status === 200).map(x => x.endpoint.replace('POST api/v2/', '')).join(', ')} (Correlation IDs in the page body).`]),
    `Result: ${r.status}. ${String(r.note).slice(0, 900)}`].join('\n');
  const keep = prevBy[r.id] || {};
  items.push({ caseId: r.id, cls, result: r.status, title, severity, type, step, pnr, route, expected: L.maskText(String(c.expected || '').trim()).slice(0, 1500), steps: L.maskText(stepsTxt).slice(0, 1990), actual: L.maskText(actualTxt).slice(0, 1990), note: L.maskText(String(r.note)), calls, evidenceDir: `reissue/evidence/riyadhair-ne7/${r.id}/`, rxqc: keep.rxqc || { 'TC-ELIG-SEC-04': 'RXQC-2', 'TC-REISSUE-REG-03': 'RXQC-3' }[r.id] || null, notionUrl: keep.notionUrl || { 'TC-ELIG-SEC-04': 'https://app.notion.com/p/42a02e1b871881c39fc9fc895678f5ca', 'TC-REISSUE-REG-03': 'https://app.notion.com/p/42a02e1b871881e5ac79cf5fb117dcde' }[r.id] || null, notionStatus: SPEC.has(r.id) ? 'New' : 'Need info', bodyAppended: keep.bodyAppended || false });
}
const doc = { generated: new Date().toISOString(), run: { host: L.BASE, supplier: L.SUPPLIER, selector: L.SELECTOR, date: L.TODAY.toISOString().slice(0, 10) }, items };
const text = JSON.stringify(doc, null, 1);

// ---- leak scan against the real secrets (values are never printed) ----
const secrets = [];
const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(['api key', fs.readFileSync(kf, 'utf8').trim()]);
for (const b of Object.values(st.bookings)) { if (b.bookingToken) secrets.push(['bookingToken', b.bookingToken]); if (b.surName) secrets.push(['surname', b.surName]); for (const t of b.tickets || []) if (t.n) secrets.push(['ticket', t.n]); }
const leaks = secrets.filter(([, v]) => v && v.length >= 5 && text.includes(v)).map(([k]) => k);
const generic = (text.match(/\b\d{3}-?\d{10}\b/g) || []).length;
if (leaks.length || generic) { console.log('LEAK CHECK FAILED', [...new Set(leaks)], 'ticket-like', generic); process.exit(2); }
fs.writeFileSync(OUT, text);
console.log('items', items.length, JSON.stringify(items.reduce((a, i) => (a[i.cls] = (a[i.cls] || 0) + 1, a), {})), 'leak check OK (', secrets.length, 'secrets checked )');
for (const i of items) console.log(i.cls.padEnd(8), i.caseId.padEnd(20), i.pnr.padEnd(6), 'calls', i.calls.length, 'max block', Math.max(0, ...i.calls.flatMap(c => [c.req.length, c.res.length])));
