// Regrade the 2026-12-04 retest (st.retest) into reports/riyadhair_ne7_retest_2026-12-04.json (masked; feeds Notion + HTML).
// Run with the same env as retest_20261204.mjs (NDC_STATE = the 2026-12-04 state file).
import fs from 'node:fs';
import path from 'node:path';
import { L, st, WS } from './cfg.mjs';
const OUT = path.join(WS, 'reports', 'riyadhair_ne7_retest_2026-12-04.json');
const EVD = path.join(WS, 'evidence', 'riyadhair-ne7', 'retest-2026-12-04');
const pages = JSON.parse(fs.readFileSync(path.join(WS, 'reports', 'riyadhair_ne7_notion_pages.json'), 'utf8'));
const items = JSON.parse(fs.readFileSync(path.join(WS, 'reports', 'riyadhair_ne7_bug_items.json'), 'utf8')).items;
const pageOf = (rx) => { const it = items.find(i => i.rxqc === rx); return it ? String(pages[it.caseId]).replace(/-/g, '') : null; };
const ENV = 'ne7 blocker (RXQC-28): every RiyadhAir Reissue call (Eligibility, Reshop, Reprice) returns 409 OperationNotSupported "RiyadhAir does not exists" for any credentialsSelector';
// Notion status and the developers' last position, read from each page's comments on 2026-12-04.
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
  'RXQC-11': ['Ready for retest', 'Fixed in 46b9c1bc3 (send BOTH legs; unchanged leg with its date). "Deployed to ne7: no" (2026-12-03).'],
  'RXQC-12': ['Ready for retest', 'Fixed in 46b9c1bc3. "Deployed to ne7: no" (2026-12-03).'],
  'RXQC-13': ['Ready for retest', 'Works as designed: a route change to one segment is a valid reissue; verify offers and Exchange = Reprice.'],
  'RXQC-14': ['Ready for retest', 'Fixed in da38f97d0; ready for QC retest after deploy.'],
  'RXQC-15': ['Ready for retest', 'Works with 46b9c1bc3 when only the changed leg is sent; Exchange on multi-city not run by dev.'],
  'RXQC-16': ['Ready for retest', 'Works with 46b9c1bc3 when only the changed leg is sent; Exchange on multi-city not run by dev.'],
  'RXQC-17': ['Blocked', 'Supplier behaviour (seat becomes seat-less service); QC to confirm on ne7 and decide.'],
  'RXQC-18': ['Ready for retest', '"QC verified PASS; closed."'],
  'RXQC-19': ['Blocked', 'Blocked by test data; not a reissue defect.'],
  'RXQC-20': ['Blocked', 'Blocked by test data; not a reissue defect.'],
  'RXQC-21': ['Out of scope', 'Other supplier (AegeanV21, ADO 66444).'],
  'RXQC-22': ['Out of scope', 'Other supplier (AJet).'],
  'RXQC-23': ['Ready for retest', 'Fixed in 46b9c1bc3: 409 "The journeys must stay in date order...". "Deployed to ne7: no".'],
  'RXQC-24': ['Blocked', 'Supplier behaviour, no code change; confirm on ne7 that the post-exchange raw OrderRetrieve has no SeatOnLeg.'],
  'RXQC-25': ['Blocked', 'Supplier behaviour, no code change; confirm on ne7.'],
  'RXQC-26': ['Out of scope', 'Seat service (IPostSeatMapService not registered for Riyadh Air).'],
  'RXQC-27': ['Out of scope', 'Seat service (IPostSeatMapService not registered for Riyadh Air).'],
};
const R = st.retest; const pick = (id) => R[id] || {};
const blockedBy = (src, extra = '') => ({ result: 'BLOCKED (ne7 environment)', note: `${ENV}. ${extra}`.trim(), http: src.http, cids: src.cids, evidence: src.evidence });
const rows = {
  'RXQC-2': blockedBy(pick('RXQC-2'), 'Eligibility with UAE, EGY and KSA (own selector) all answer this 409, and so does Reshop with UAE. The fix (b9653e7b8) cannot be verified: the expected 409 "does not belong to the account of the selected credentialsSelector" never appears, and KSA no longer gets 200.'),
  'RXQC-3': { ...pick('RXQC-3'), result: 'UNCHANGED (out of scope – booking service)', note: 'Void of never-reissued 9K9VSA: Void 200 with voidedTickets ticketStatus "Refunded"; Retrieve after 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired" (ctx CLOSED "Order is Cancelled"). Same as 2026-12-02. Q63GCK and NCABPV (not reissued: reissue blocked) give the same result.' },
  'RXQC-4': blockedBy(pick('RXQC-4'), 'Dev expected results not verifiable: without gdsPNR, without pnr and with a raw order id as bookingToken all return the same 409 instead of 200 / 400 "PNR is required" / 400 "Invalid Booking Token".'),
  'RXQC-5': blockedBy(pick('RXQC-5'), 'No exchange could be made on Q63GCK (Eligibility and Reshop 409 three times), so repeated reissue and per-exchange Reprice charging could not be verified.'),
  'RXQC-6': blockedBy(pick('RXQC-6'), 'Reshop on Q63GCK (D+37) 409, so modifyPrice.taxesAndFees could not be read. Original ticket taxes for the comparison: T2 5.00, K7 66.90, IO 25.00, YQ 60.00 (total 156.90 SAR).'),
  'RXQC-7': blockedBy(pick('RXQC-7'), `Reshop 409 at ${st.meta.rxqc7?.reshopAt}; V2 Search at ${st.meta.rxqc7?.searchAt} returned ${st.meta.rxqc7?.searchOffers} offers. The fare-level comparison the developer asked for is not possible from the API: rbd is null on every offer of every endpoint (both runs) and no fare basis / price-class code is returned (see RXQC-29).`),
  'RXQC-8': blockedBy(pick('RXQC-8'), 'Reshop without gdsPNR and without pnr both return the same 409 instead of 200 with offers / 400.'),
  'RXQC-9': { result: 'NOT RETESTED (no reissued ticket)', note: 'Needs a reissued ticket; no Exchange was possible on ne7 (RXQC-28). Void + Retrieve on a non-reissued ticket behave as in RXQC-3.', http: pick('RXQC-9').http, cids: pick('RXQC-9').cids, evidence: pick('RXQC-9').evidence },
  'RXQC-10': { result: 'NOT RETESTED (no reissued ticket)', note: 'Needs a reissued ticket; no Exchange was possible on ne7 (RXQC-28). Void of Q63GCK (not reissued) returned Void 200 "Refunded" and Retrieve 409 A0008, as in RXQC-3.', http: pick('RXQC-10').http, cids: pick('RXQC-10').cids, evidence: pick('RXQC-10').evidence },
  'RXQC-11': { result: 'BLOCKED (ne7 environment)', note: `${ENV}. Not executed: a round-trip booking was not created because every Reissue call fails before the supplier is reached (Eligibility/Reshop/Reprice 409 on Q63GCK and NCABPV). The developer also noted commit 46b9c1bc3 was not deployed to ne7 on 2026-12-03.`, http: ['Eligibility 409 (representative KSA call on Q63GCK; this case was not executed)'], cids: pick('RXQC-2').cids.slice(2, 3), evidence: pick('RXQC-2').evidence },
  'RXQC-14': blockedBy(pick('RXQC-14'), 'Business booking NCABPV (RX15 2027-01-05, total 2280.45 SAR) was created, but Eligibility and Reshop for the downgrade return the 409, so Reprice vs Exchange could not be compared.'),
  'RXQC-19': blockedBy(pick('RXQC-19'), 'Reshop on D+31..D+36 for Q63GCK: all 6 calls 409; no zero-difference offer could be looked for.'),
  'RXQC-20': { result: 'STILL BLOCKED (test data + ne7 environment)', note: `No partly flown booking can be produced on staging, and ${ENV}.`, http: [], cids: [], evidence: null },
  'RXQC-21': { result: 'NOT RETESTED (out of scope – other supplier)', note: 'AegeanV21 is outside this RiyadhAir-only run; no request sent.', http: [], cids: [], evidence: null },
  'RXQC-22': { result: 'NOT RETESTED (out of scope – other supplier)', note: 'AJet is outside this RiyadhAir-only run; no request sent.', http: [], cids: [], evidence: null },
  'RXQC-26': { ...pick('RXQC-26'), result: 'UNCHANGED (out of scope – seat service)', note: 'SeatAfterHold on Q63GCK: 409 OperationNotSupported "RiyadhAir does not exists" (same as 2026-12-02).' },
  'RXQC-27': { ...pick('RXQC-27'), result: 'UNCHANGED (out of scope – seat service)', note: 'SeatAfterHold (post-order seat) on Q63GCK: 409 OperationNotSupported "RiyadhAir does not exists" (same as 2026-12-02).' },
};
for (const id of ['RXQC-12', 'RXQC-13', 'RXQC-15', 'RXQC-16', 'RXQC-23']) rows[id] = { ...rows['RXQC-11'], note: rows['RXQC-11'].note.replace('a round-trip booking was', id === 'RXQC-13' ? 'a connecting booking was' : /15|16/.test(id) ? 'a multi-city booking was' : 'a round-trip booking was') };
rows['RXQC-13'].note = rows['RXQC-13'].note.replace(' The developer also noted commit 46b9c1bc3 was not deployed to ne7 on 2026-12-03.', '');
for (const id of ['RXQC-17', 'RXQC-18', 'RXQC-24', 'RXQC-25']) rows[id] = { ...rows['RXQC-11'], note: `${ENV}. Not executed: the seat + ancillary booking (TC-LIFE-05) was not created because the reissue that this case needs cannot run (Eligibility/Reshop/Reprice 409 on Q63GCK). The confirmation the developer asked for (post-exchange Retrieve without SeatOnLeg) is still open.` };
rows['RXQC-18'].note = `${ENV}. Not executed: the TC-LIFE-05 seat + ancillary reissue cannot run. RXQC-18 was a PASS on 2026-12-02 (seat/ancillary value carried, totals reconcile) and the developer comment says "QC verified PASS; closed"; closing is left to the QC owner.`;

// Masked JSON excerpt: the first call of the item's evidence (request + response), shortened for a Notion code block.
function excerpt(ev, cids = []) {
  if (!ev) return null; const f = path.join(path.dirname(WS), ev.replace(/^reissue\//, 'reissue/'));
  const p = fs.existsSync(f) ? f : path.join(EVD, path.basename(ev)); if (!fs.existsSync(p)) return null;
  const calls = JSON.parse(fs.readFileSync(p, 'utf8'));
  const want = cids.map(x => String(x).split('=').pop());
  const c = calls.find(x => want.length && want.includes(x.correlationId) && x.status >= 400) || calls.find(x => x.status >= 400 && /Reissue|SeatMap|Void/.test(x.route)) || calls.find(x => /Void/.test(x.route)) || calls[0];
  let res = typeof c.res === 'object' && c.res ? (c.res.offers ? { ...c.res, offers: `[${c.res.offers.length} offers]` } : c.res) : c.res;
  if (res && typeof res === 'object' && JSON.stringify(res).length > 1200) res = Object.fromEntries(Object.entries(res).map(([k, v]) => [k, ((typeof v === 'object' && v) || typeof v === 'string') && JSON.stringify(v).length > 300 ? `<${typeof v === 'string' ? 'raw supplier text, ' + v.length + ' chars' : Array.isArray(v) ? v.length + ' items' : 'object'} omitted; full masked body in the evidence file>` : v]));
  return L.maskText(JSON.stringify({ request: { method: 'POST', route: c.route, at: c.at, CorrelationId: c.correlationId, 'x-api-key': '<masked>', body: c.req }, response: { status: c.status, body: res } }, null, 1)).slice(0, 1900);
}
const out = Object.keys(D).sort((a, b) => +a.slice(5) - +b.slice(5)).map(id => {
  const r = rows[id] || {}; return { id, pageId: pageOf(id), notionStatus: D[id][0], dev: D[id][1], result: r.result, note: L.maskText(r.note || ''), http: r.http || [], cids: r.cids || [], evidence: r.evidence || null, excerpt: excerpt(r.evidence, r.cids) };
});
const extra = ['PAX-MAX', 'STOPS-2', 'SHOP-4ADT', 'SHOP-9MIX', 'SHOP-CONN', 'SHOP-CONN2', 'SHOP-RT', 'SHOP-MC3', 'SHOP-BUS'].map(id => ({ id, ...R[id], excerpt: undefined }));
fs.writeFileSync(OUT, JSON.stringify({ date: '2026-12-04', host: L.BASE, env: ENV, rows: out, extra, audit: st.audit, meta: { rxqc7: st.meta.rxqc7, rxqc6: st.meta.rxqc6 } }, null, 1));
console.log('wrote', OUT, out.length, 'rows'); for (const r of out) console.log(r.id, '|', r.result, '|', r.pageId, '|', r.excerpt ? r.excerpt.length : 0);
