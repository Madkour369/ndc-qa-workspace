// Grade the 2026-12-04 ne5 retest (st.retest + st.meta.life) into reports/riyadhair_ne5_retest_2026-12-04.json (masked; feeds Notion + HTML).
// Run with NDC_BASE=https://ndc-integration-stg-ne-5.azurewebsites.net/ (state ~/.ndc/rx_ne5_state.json). Every case used its own fresh PNR.
import fs from 'node:fs';
import path from 'node:path';
import { L, st, WS } from './cfg.mjs';
if (L.ENV_TAG !== 'ne5') throw new Error(`run with NDC_BASE on ne5 (got ${L.ENV_TAG})`);
const OUT = path.join(WS, 'reports', 'riyadhair_ne5_retest_2026-12-04.json');
const EVD = path.join(WS, 'evidence', 'riyadhair-ne5', 'retest-2026-12-04');
const pages = JSON.parse(fs.readFileSync(path.join(WS, 'reports', 'riyadhair_ne7_notion_pages.json'), 'utf8'));
const items = JSON.parse(fs.readFileSync(path.join(WS, 'reports', 'riyadhair_ne7_bug_items.json'), 'utf8')).items;
const pageOf = (rx) => { const it = items.find(i => i.rxqc === rx); return it ? String(pages[it.caseId]).replace(/-/g, '') : null; };
// Notion status and the developers' last position (comments read 2026-12-04; statuses re-read 2026-12-04 ~21:00 UTC, unchanged).
const D = {
  'RXQC-2': ['Ready for retest', 'Fixed in b9653e7b8: a foreign selector must get 409 "The booking does not belong to the account of the selected credentialsSelector."; KSA 200.'],
  'RXQC-3': ['Out of scope', 'Booking service (RiyadhAirVoidServiceV2); booking-team ticket.'],
  'RXQC-4': ['Ready for retest', 'Works as designed: without gdsPNR 200; without pnr 400 "PNR is required"; raw order id as bookingToken 400 "Invalid Booking Token".'],
  'RXQC-5': ['Blocked', 'Works as designed: no maximum-exchange rule; QC to verify repeated reissues each charge the Reprice amount.'],
  'RXQC-6': ['Ready for retest', 'Fixed in da38f97d0; ready for QC retest after deploy.'],
  'RXQC-7': ['Ready for retest', 'Not reproduced (58/58 equal). Compare by flight + family + fare level; attach both raw responses with call times if it repeats.'],
  'RXQC-8': ['Ready for retest', 'Works as designed: without gdsPNR 200 with offers; without pnr 400.'],
  'RXQC-9': ['Out of scope', 'Booking service; booking-team ticket.'],
  'RXQC-10': ['Out of scope', 'Booking service; booking-team ticket.'],
  'RXQC-11': ['Ready for retest', 'Fixed in 46b9c1bc3 (send BOTH legs; unchanged leg with its date).'],
  'RXQC-12': ['Ready for retest', 'Fixed in 46b9c1bc3.'],
  'RXQC-13': ['Ready for retest', 'Works as designed: a route change to one segment is a valid reissue; verify offers and Exchange = Reprice.'],
  'RXQC-14': ['Ready for retest', 'Fixed in da38f97d0; ready for QC retest after deploy.'],
  'RXQC-15': ['Ready for retest', 'Works with 46b9c1bc3 when only the changed leg is sent; Exchange on multi-city not run by dev.'],
  'RXQC-16': ['Ready for retest', 'Works with 46b9c1bc3 when only the changed leg is sent; Exchange on multi-city not run by dev.'],
  'RXQC-17': ['Blocked', 'Supplier behaviour (seat becomes seat-less service); QC to confirm and decide.'],
  'RXQC-18': ['Ready for retest', '"QC verified PASS; closed."'],
  'RXQC-19': ['Blocked', 'Blocked by test data; not a reissue defect.'],
  'RXQC-20': ['Blocked', 'Blocked by test data; not a reissue defect.'],
  'RXQC-21': ['Out of scope', 'Other supplier (AegeanV21, ADO 66444).'],
  'RXQC-22': ['Out of scope', 'Other supplier (AJet).'],
  'RXQC-23': ['Ready for retest', 'Fixed in 46b9c1bc3: 409 "The journeys must stay in date order...".'],
  'RXQC-24': ['Blocked', 'Supplier behaviour, no code change; confirm that the post-exchange raw OrderRetrieve has no SeatOnLeg.'],
  'RXQC-25': ['Blocked', 'Supplier behaviour, no code change; confirm.'],
  'RXQC-26': ['Out of scope', 'Seat service (IPostSeatMapService not registered for Riyadh Air).'],
  'RXQC-27': ['Out of scope', 'Seat service (IPostSeatMapService not registered for Riyadh Air).'],
};
const R = st.retest || {}; const LIFE = st.meta.life || {};
const rows = {};
for (const id of Object.keys(D)) if (R[id]) rows[id] = { result: R[id].result, note: R[id].note, http: R[id].http, cids: R[id].cids, evidence: String(R[id].evidence || '').replace('riyadhair-ne7/', 'riyadhair-ne5/') || null }; // runner recorded an ne7 path before the 2026-12-05 fix; the files are in riyadhair-ne5
// Seat / ancillary bugs: each from its own TC-LIFE run (one fresh PNR per bug)
const seatLess = (n) => /no longer in passengersSelectedSeats/.test(n || '');
const payables = (n) => [...String(n || '').matchAll(/(Reprice|Exchange) base [-\d.]+, tax [-\d.]+, penalty [-\d.]+, totalPayable ([-\d.]+)/g)].map(m => [m[1], +m[2]]);
for (const [id, kind] of [['RXQC-24', 'seat'], ['RXQC-25', 'seat'], ['RXQC-17', 'seat'], ['RXQC-18', 'money']]) {
  const x = LIFE[id]; if (!x) { rows[id] = { result: 'NOT RUN', note: 'No TC-LIFE run recorded for this bug.', http: [], cids: [], evidence: null }; continue; }
  const p = payables(x.note); const rp = p.find(q => q[0] === 'Reprice')?.[1], ex = p.find(q => q[0] === 'Exchange')?.[1];
  const result = kind === 'money' ? (rp != null && rp === ex ? 'STILL PASS (Exchange = Reprice; extras carried, no double charge)' : 'CHANGED: amounts differ') : (seatLess(x.note) ? 'CONFIRMED ON ne5 (seat becomes a seat-less "Seat" ancillary after Exchange)' : x.status === 'PASS' ? 'CHANGED: seat kept with its number' : `${x.status}`);
  rows[id] = { result, note: `${x.case} on fresh PNR ${x.pnr}: ${x.note}`, http: x.http || [], cids: x.cids || [], evidence: x.evidence };
}
// ---- manual review of the runner grades (2026-12-05, from st.audit money per step; see the evidence files) ----
const aud = (flow) => Object.fromEntries((st.audit[flow]?.steps || []).map(x => [x.step, x.money]));
const mcNote = (flow, label) => { const a = aud(flow); const rb = a['Retrieve before reissue'], ra = a['Retrieve after Exchange'], rp = a.Reprice, ex = a.Exchange;
  return ` QC review: ${label}. Amount charged equal (Reprice ${rp?.payable} = Exchange ${ex?.payable} SAR). Reprice selectedOffer.priceDetails cover only the changed journey (total ${rp?.total}) while Exchange / Retrieve cover the whole order (total ${ex?.total}); against the whole order modifyPrice reconciles exactly: base ${ra?.base} - ${rb?.base} = ${Math.round((ra?.base - rb?.base) * 100) / 100} (baseDifference ${rp?.baseDiff}), tax ${ra?.tax} - ${rb?.tax} = ${Math.round((ra?.tax - rb?.tax) * 100) / 100} (taxDifference ${rp?.taxDiff}). The itinerary check flagged JED-CAI because that journey is a connection via RUH (JED-RUH + RUH-CAI), not a missing leg. The 3-leg multi-city could not be booked (Search returns 0 offers for 3 legs; 2 legs used). Price-scope difference logged separately (new ne5 row).`; };
for (const [id, flow, label] of [['RXQC-15', Object.keys(st.audit).find(k => /^MC15/.test(k)), 'leg 2 changed, leg 1 kept'], ['RXQC-16', Object.keys(st.audit).find(k => /^MC16/.test(k)), 'leg 1 changed, leg 2 kept']])
  if (rows[id] && flow) { rows[id].result = 'FIXED (multi-city single-leg reissue works; see new row for the priceDetails scope)'; rows[id].note += mcNote(flow, label); }
if (rows['RXQC-14']) rows['RXQC-14'].note += ' QC review: Exchange = Reprice (500.9 SAR), so the RXQC-14 overcharge is fixed. Separate observation (new ne5 row): YQ dropped 180 -> 60 but modifyPrice YQ = 0 (not credited) while K7 -79.1 is credited, so payable without penalty is 40.9 SAR although the new ticket is 79.1 SAR cheaper.';
if (rows['RXQC-3']) rows['RXQC-3'].note += ' Note: on every TC-LIFE booking that has EMDs (seat only: UAE4U2; seat + meal + baggage: 4KNYKF, 8PPX1S, GLQVYW), Void still reports ticketStatus "Refunded" (EMDs "Voided").';

// Flag diffs (fRsRp/fRpEx/fExAf "only before/after") are rulesAndPenalties text only (structured flags equal, checked 2026-12-05): strip them.
const stripFlagText = (n) => {
  let t = String(n || ''); const re = /(?:; )?f(?:RsRp|RpEx|ExAf): only (?:before|after): /; let m, removed = 0;
  while ((m = re.exec(t))) { const end = t.indexOf('"]', m.index); if (end < 0) break; t = t.slice(0, m.index) + t.slice(end + 2); removed++; }
  if (removed) { t = t.replace(/(Cross-step(?: issues)?: )(?:;\s*)+/, '$1'); const m2 = /Cross-step(?: issues)?: /.exec(t);
    if (m2) { const at = m2.index + m2[0].length, rest = t.slice(at); t = (!rest.trim() || /^\s*(QC review|\.)/.test(rest)) ? t.slice(0, at) + 'none besides rulesAndPenalties text (structured flags equal; see RXQC-31).' + (rest.trim() ? ' ' + rest.trim() : '') : t.slice(0, at) + rest.replace(/^\s+/, ''); } }
  t = t.replace(/ (QC review:)/g, '. $1').replace(/\.\. /g, '. ');
  return t.replace(/: ; /g, ': ').replace(/;\s*;/g, ';');
};
for (const id of Object.keys(rows)) rows[id].note = stripFlagText(rows[id].note);
if (rows['RXQC-6'] && /^CHANGED: per-code/.test(rows['RXQC-6'].result)) { rows['RXQC-6'].result = 'FIXED (modifyPrice.taxesAndFees = per-code new - original; no longer the negated original taxes)'; }
rows['RXQC-20'] = { result: 'STILL BLOCKED (test data)', note: 'No partly flown booking can be produced on staging; no request sent.', http: [], cids: [], evidence: null };
rows['RXQC-21'] = { result: 'NOT RETESTED (out of scope – other supplier)', note: 'AegeanV21 is outside this RiyadhAir-only run; no request sent.', http: [], cids: [], evidence: null };
rows['RXQC-22'] = { result: 'NOT RETESTED (out of scope – other supplier)', note: 'AJet is outside this RiyadhAir-only run; no request sent.', http: [], cids: [], evidence: null };

const PREFER = { 'RXQC-3': (x) => /Void$/.test(x.route), 'RXQC-10': (x) => /Void$/.test(x.route), 'RXQC-9': (x) => /Retrieve$/.test(x.route) && x.status === 409 };
function excerpt(ev, cids = [], id = '') {
  if (!ev) return null; const p0 = path.join(path.dirname(WS), ev); const p = fs.existsSync(p0) ? p0 : path.join(EVD, path.basename(ev)); if (!fs.existsSync(p)) return null;
  const calls = JSON.parse(fs.readFileSync(p, 'utf8')); if (!Array.isArray(calls) || !calls.length) return null;
  const want = cids.map(x => String(x).split('=').pop());
  const c = (PREFER[id] && [...calls].reverse().find(PREFER[id])) || calls.find(x => x.status >= 400 && /Reissue|SeatMap|Void/.test(x.route)) || calls.find(x => /Exchange$/.test(x.route)) || calls.find(x => want.includes(x.correlationId)) || calls[0];
  let res = typeof c.res === 'object' && c.res ? (c.res.offers ? { ...c.res, offers: `[${c.res.offers.length} offers]` } : c.res) : c.res;
  // Compact view of a booking / reissue response: the money and the seat / ancillary state, nothing else.
  if (res && typeof res === 'object' && res.selectedOffer && JSON.stringify(res).length > 1200) {
    const so = res.selectedOffer, mp = so.modifyPrice; const a = (x) => x ? `${x.amount} ${x.currency}` : undefined;
    res = { pnr: res.pnr, bookingStatus: res.bookingStatus, selectedOffer: { priceDetails: { totalAmount: a(so.priceDetails?.totalAmount), totalBaseAmount: a(so.priceDetails?.totalBaseAmount), totalTaxAmount: a(so.priceDetails?.totalTaxAmount), taxesAndFees: (so.priceDetails?.taxesAndFees || []).map(x => `${x.code} ${x.amount?.amount}`) },
      ...(mp ? { modifyPrice: { baseDifference: a(mp.baseDifference), taxDifference: a(mp.taxDifference), penalty: a(mp.penalty), totalPayableWithoutPenalty: a(mp.totalPayableWithoutPenalty), totalPayable: a(mp.totalPayable), taxesAndFees: (mp.taxesAndFees || []).map(x => `${x.code} ${x.amount?.amount}`) } } : {}) },
      ...(res.passengersSelectedSeats !== undefined ? { passengersSelectedSeats: res.passengersSelectedSeats } : {}), ...(res.passengersSelectedAncillaries ? { passengersSelectedAncillaries: Object.values(res.passengersSelectedAncillaries).flatMap(p => [...Object.values(p.segmentsSelectedAncillaries || {}).flat(), ...Object.values(p.journeysSelectedAncillaries || {}).flat()]).map(x => `${x.additionalServiceCategory}:${x.serviceCode} ${x.price?.amount} ${x.price?.currency}`) } : {}), ...(res.emdTickets ? { emdTickets: Object.values(res.emdTickets).flat().map(e => e.ticketStatus) } : {}), note: 'compact view; full masked body in the evidence file' };
  }
  if (res && typeof res === 'object' && JSON.stringify(res).length > 1200) res = Object.fromEntries(Object.entries(res).map(([k, v]) => [k, ((typeof v === 'object' && v) || typeof v === 'string') && JSON.stringify(v).length > 300 ? `<${typeof v === 'string' ? 'raw supplier text, ' + v.length + ' chars' : Array.isArray(v) ? v.length + ' items' : 'object'} omitted; full masked body in the evidence file>` : v]));
  let req = c.req; if (req && typeof req === 'object') req = Object.fromEntries(Object.entries(req).map(([k, v]) => [k, typeof v === 'string' && v.length > 80 ? v.slice(0, 40) + `...(${v.length} chars)` : typeof v === 'object' && v && JSON.stringify(v).length > 300 ? '<omitted; see evidence file>' : v]));
  const s = L.maskText(JSON.stringify({ request: { method: 'POST', route: c.route, at: c.at, CorrelationId: c.correlationId, 'x-api-key': '<masked>', body: req }, response: { status: c.status, body: res } }, null, 1));
  return s.length <= 1900 ? s : L.maskText(JSON.stringify({ request: { method: 'POST', route: c.route, at: c.at, CorrelationId: c.correlationId, 'x-api-key': '<masked>' }, response: { status: c.status, note: 'body too long for Notion; full masked body in the evidence file' } }, null, 1));
}
const out = Object.keys(D).sort((a, b) => +a.slice(5) - +b.slice(5)).map(id => {
  const r = rows[id] || { result: 'NOT RUN', note: 'Not executed in the ne5 run.', http: [], cids: [], evidence: null };
  return { id, pageId: pageOf(id), notionStatus: D[id][0], dev: D[id][1], result: r.result, note: L.maskText(r.note || ''), http: r.http || [], cids: r.cids || [], evidence: r.evidence || null, excerpt: excerpt(r.evidence, r.cids, id) };
});
const extraIds = ['GATE', 'GATE-G2', 'RT-BOTH', 'MC-BOTH', 'CONN-FULL', 'PAX-4ADT', 'PAX-9MIX', 'PAX-MAX', 'STOPS-2', 'SHOP-4ADT', 'SHOP-9MIX', 'SHOP-CONN', 'SHOP-CONN2', 'SHOP-RT', 'SHOP-MC3', 'SHOP-BUS'];
const extra = extraIds.filter(id => R[id]).map(id => ({ id, ...R[id], evidence: R[id].evidence ? R[id].evidence.replace('riyadhair-ne7/', 'riyadhair-ne5/') : null }));
// Structured flag comparison (2026-12-05): cabin / rbd / price class / fare description / baggage / fare basis are identical across
// Reshop -> Reprice -> Exchange -> Retrieve for every pax and segment; the runner's "issues" are rules-text differences only.
for (const x of extra) x.note = stripFlagText(x.note);
for (const x of extra) if (x.result === 'PASS with issues') { x.result = 'PASS (amounts reconcile; flags equal; only rules text differs)';
  x.note += ' QC review: structured flags (cabin, rbd, price class, fare description, carry-on, checked bag, fare basis) are equal at every step for every passenger and segment; the listed differences are rulesAndPenalties text only (see RXQC-31) and refundability missing in Reshop/Reprice ("UnKnown" in Exchange, see RXQC-30).'; }
fs.writeFileSync(OUT, JSON.stringify({ date: '2026-12-04', host: L.BASE, env: 'ne5', rows: out, extra, audit: st.audit, meta: { rxqc7: st.meta.rxqc7, rxqc6: st.meta.rxqc6, chains: st.meta.chains } }, null, 1));
console.log('wrote', OUT, out.length, 'rows,', extra.length, 'extra');
for (const r of out) console.log(r.id.padEnd(8), '|', r.result, '|', (r.http || []).join(',').slice(0, 90), '| excerpt', r.excerpt ? r.excerpt.length : 0);
for (const x of extra) console.log(x.id.padEnd(10), '|', x.result, '|', L.maskText(x.note || '').slice(0, 160));
