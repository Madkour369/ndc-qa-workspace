// Port of block5 (negative hops, raw-payload leak, scope blocks, CAPCHECK) + remaining AC-03 cases (full chains on P, Q, C, E).
import fs from 'node:fs';
import { L, st, bk, PASS, FAIL, BLOCKED, runCase, isCab, segs, main, ECO, tk, retr, chain, ok200, failAll, errOf, save, note } from './cfg.mjs';
const log = () => fs.readFileSync(process.env.NDC_LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l));
const eco = (res) => (res.offers || []).find(o => isCab(o, ECO));
const tset = (r) => tk(r).map(t => t.ticketNumber).sort().join();

// ---- CAPCHECK (from the capcheck logs) ----
{ const cc = JSON.parse(fs.readFileSync(new URL('../../evidence/riyadhair-ne7/capcheck/00_capcheck_summary.json', import.meta.url), 'utf8'));
  const cc2 = JSON.parse(fs.readFileSync(new URL('../../evidence/riyadhair-ne7/capcheck2/00_capcheck2_summary.json', import.meta.url), 'utf8'));
  const rows = [...cc.rows, ...cc2.rows]; const ok = rows.every(r => r.status === 200 && r.offers > 0);
  st.results['TC-CAPCHECK-RIYADHAIR-POS-01'] = { id: 'TC-CAPCHECK-RIYADHAIR-POS-01', status: ok ? 'PASS' : 'FAIL', note: `V2 Search RiyadhAir/KSA on ne7: ${rows.length} searches (one-way, mixed pax, round trip, multi-city, connecting) all HTTP 200 with offers`, cids: rows.map(r => r.correlationId) };
  console.log('[CAPCHECK]', st.results['TC-CAPCHECK-RIYADHAIR-POS-01'].status); }

// ---- NEGHOP 7/8/9 on E (never reissued yet) ----
{ const E = bk('E'); L.setCase('FLOW-NEGHOP'); const before = await retr(E); const bT = tset(before); const pax = L.paxArray(E.pax);
  L.setCase('FLOW-V2-RI-01-NEGHOP7'); const h7 = await L.reshop({ ...L.idOf(E), pnr: 'ZZZZZZ', searchCriteria: main(37), passengers: pax }); const a7 = await retr(E);
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP7', async () => [400, 409].includes(h7.status) && tset(a7) === bT ? PASS(`Reshop with pnr=ZZZZZZ rejected ${h7.status} ${errOf(h7)}; booking unchanged`) : FAIL(`Reshop HTTP ${h7.status} ${errOf(h7)}; tickets unchanged=${tset(a7) === bT}`, { ev: [h7, a7], inferred: true }));
  L.setCase('FLOW-V2-RI-01-NEGHOP8'); const rs = await L.reshopFor(E, main(37)); const h8 = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: 'INVALID-OFFER' }); const a8 = await retr(E);
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP8', async () => [400, 409].includes(h8.status) && tset(a8) === bT ? PASS(`Reprice with INVALID-OFFER rejected ${h8.status} ${errOf(h8)}; booking unchanged`) : FAIL(`Reprice HTTP ${h8.status} ${errOf(h8)}`, { ev: [rs, h8, a8], inferred: true }));
  L.setCase('FLOW-V2-RI-01-NEGHOP9'); const rp = await L.reprice({ responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }); const h9 = await L.exchange({ responseId: rp.res.responseId, selectedOfferId: 'INVALID-OFFER' }); const a9 = await retr(E);
  if (h9.status === 200) note('E', `UNEXPECTED Exchange 200 with INVALID-OFFER (${h9.correlationId})`);
  const unchanged = tset(a9) === bT && JSON.stringify(segs(a9.res)) === JSON.stringify(segs(before.res));
  await runCase(st, 'FLOW-V2-RI-01-NEGHOP9', async () => [400, 409].includes(h9.status) && unchanged ? PASS(`Exchange with INVALID-OFFER rejected ${h9.status} ${errOf(h9)}; Retrieve shows the original itinerary and tickets`) : FAIL(`Exchange HTTP ${h9.status} ${errOf(h9)}; unchanged=${unchanged}`, { ev: [rs, rp, h9, a9], inferred: true }));
  save(); }

// ---- SEC-01: error bodies must not expose raw supplier payloads / credentials ----
{ const L2 = log(); const leaky = L2.filter(c => /api\/v2\/(Reissue|FlightBooking)/.test(c.route) && c.status >= 400 && c.res && typeof c.res === 'object' && ((c.res.OriginalSupplierRequest && String(c.res.OriginalSupplierRequest).length > 20) || (c.res.originalSupplierRequest && String(c.res.originalSupplierRequest).length > 20)));
  const reissueLeaky = leaky.filter(c => c.route.includes('/Reissue/')); const sample = reissueLeaky[0] || leaky[0];
  const txt = String(sample?.res?.OriginalSupplierRequest || sample?.res?.originalSupplierRequest || '');
  const exposes = ['<masked>', 'AgencyID', 'PseudoCity', 'IATA_Number', 'AgentUser', 'Party', 'Sender', 'TravelAgency', 'OwnerCode'].filter(k => txt.includes(k));
  const eps = [...new Set(leaky.map(c => c.route.split('/').slice(-2).join('/') + ' ' + c.status))];
  st.secLeak = { reissue: reissueLeaky.length, all: leaky.length, eps, sampleCid: sample?.correlationId, exposes };
  await runCase(st, 'TC-REISSUE-SEC-01', async () => reissueLeaky.length ? FAIL(`${reissueLeaky.length} Reissue error responses carry OriginalSupplierRequest/OriginalSupplierResponse with the raw supplier IATA XML (endpoints/status: ${eps.filter(e => e.includes('Reissue')).join(', ')}); the payload includes sender/agency party elements (${exposes.join(', ')}); sensitive values are masked in the saved evidence`, { ev: [sample] }) : PASS(`no raw supplier payload in Reissue error bodies${leaky.length ? ` (${leaky.length} non-Reissue error bodies do: ${eps.join(', ')})` : ''}`)); }

// ---- BLOCKED by scope / data ----
await runCase(st, 'TC-REISSUE-BIZ-10', async () => BLOCKED('needs a booking with paid ancillary and seat (GetAncillary/SeatMap/Book with selections); not in this run'));
await runCase(st, 'TC-REISSUE-BIZ-11', async () => BLOCKED('needs paid baggage/seat amounts (same dependency as TC-REISSUE-BIZ-10)'));
await runCase(st, 'FLOW-V2-RI-09', async () => BLOCKED('AegeanV21 flow: outside this RiyadhAir-only run'));
await runCase(st, 'FLOW-V2-RI-10', async () => BLOCKED('Ajet flow: outside this RiyadhAir-only run'));
save();

// ================= AC-03 full chains =================
const allOnNew = (c, n, day) => tk(c.after).length === n && segs(c.after.res).every(s => s.includes(day)) && tk(c.after).every(t => t.ticketStatus === 'Booked');
const day37 = L.dplus(37).slice(0, 10);
// TC-REISSUE-BIZ-02: P (2 ADT + 1 INF)
{ const P = bk('P'); L.setCase('TC-REISSUE-BIZ-02'); const c = await chain(P, main(37), eco);
  if (c.fail) { await failAll(['TC-REISSUE-BIZ-02'], c); note('P', `reissue failed: ${c.fail}`); }
  else { note('P', `reissue D+30 -> D+37 (Exchange ${c.ex.correlationId})`); await runCase(st, 'TC-REISSUE-BIZ-02', async () => ok200(c) && allOnNew(c, 3, day37) ? PASS('2 ADT + 1 INF: all 3 passengers on the new itinerary with tickets; none left on the old one') : FAIL(`tickets after ${tk(c.after).length} (${tk(c.after).map(t => t.ticketStatus)}); segments ${segs(c.after.res)}`, { ev: c.ev })); } save(); }
// TC-REISSUE-BIZ-08: Q (2 ADT + 1 CHD) ticket count before/after
{ const Q = bk('Q'); L.setCase('TC-REISSUE-BIZ-08'); const c = await chain(Q, main(37), eco);
  if (c.fail) { await failAll(['TC-REISSUE-BIZ-08'], c); note('Q', `reissue failed: ${c.fail}`); }
  else { note('Q', `reissue D+30 -> D+37 (Exchange ${c.ex.correlationId})`); const nb = tk(c.before).length, na = tk(c.after).length;
    await runCase(st, 'TC-REISSUE-BIZ-08', async () => nb === 3 && na === 3 ? PASS('ticket count 3 before and 3 after Exchange') : FAIL(`ticket count before ${nb}, after ${na} (expected 3 and 3)`, { ev: c.ev })); } save(); }
// TC-EXCHANGE-POS-02 + FLOW-V2-RI-03: C (ADT + CHD + INF)
{ const C = bk('C'); L.setCase('TC-EXCHANGE-POS-02'); const c = await chain(C, main(37), eco);
  if (c.fail) { await failAll(['TC-EXCHANGE-POS-02', 'FLOW-V2-RI-03'], c); note('C', `reissue failed: ${c.fail}`); }
  else { note('C', `reissue D+30 -> D+37 (Exchange ${c.ex.correlationId})`);
    const paxIds = Object.keys(c.after.res.passengersList || {}); const exT = tk(c.ex);
    await runCase(st, 'TC-EXCHANGE-POS-02', async () => c.ex.status === 200 && c.ex.res.pnr === C.pnr && exT.length === 3 && allOnNew(c, 3, day37) ? PASS(`Exchange 200; same pnr; 3 tickets (ADT, CHD, INF) on D+37; passengers in Retrieve: ${paxIds.length}`) : FAIL(`Exchange tickets ${exT.length}; Retrieve tickets ${tk(c.after).length}; segments ${segs(c.after.res)}`, { ev: c.ev }));
    await runCase(st, 'FLOW-V2-RI-03', async () => ok200(c) && c.ex.res.pnr === C.pnr && allOnNew(c, 3, day37) ? PASS('ADT+CHD+INF date change: 200 at every hop; 3 tickets on the new date; same pnr') : FAIL(`statuses ${[c.el, c.rs, c.rp, c.ex, c.after].map(r => r.status)}; tickets ${tk(c.after).length}`, { ev: c.ev })); } save(); }
// TC-EXCHANGE-BIZ-01: E (ADT + INF), infant moves with adult; record infant ticket number change
{ const E = bk('E'); L.setCase('TC-EXCHANGE-BIZ-01'); const c = await chain(E, main(37), eco);
  if (c.fail) { await failAll(['TC-EXCHANGE-BIZ-01'], c); note('E', `reissue failed: ${c.fail}`); }
  else { note('E', `reissue D+30 -> D+37 (Exchange ${c.ex.correlationId})`); const b = tk(c.before).map(t => t.ticketNumber), a = tk(c.after).map(t => t.ticketNumber); const kept = a.filter(x => b.includes(x)).length;
    await runCase(st, 'TC-EXCHANGE-BIZ-01', async () => allOnNew(c, 2, day37) ? PASS(`infant moved with the adult: 2 tickets on D+37`, `${kept} of 2 ticket numbers kept after the reissue (${kept ? 'infant/adult ticket number reused' : 'both ticket numbers changed'})`) : FAIL(`tickets after ${a.length}; segments ${segs(c.after.res)}`, { ev: c.ev, inferred: true })); } save(); }
console.log('b5_ac03 done');
