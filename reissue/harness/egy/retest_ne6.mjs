// EgyptAir Reissue retest of the Resolved bugs under ADO #69743 on ne6 (2026-12-13).
// One fresh PNR chain per bug from 01_Search; raw evidence, credentials redacted only (lib.mask).
// usage: NDC_API_KEY=... NDC_BASE=<ne6> NDC_SUPPLIER=EgyptAir NDC_SELECTOR=EGY node retest_ne6.mjs <81030|81032|81044|81045|82991|void>[,..] [outRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2];
const ROOT = path.resolve(process.argv[3] || '../../../retests/egyptair_resolved_retest_ne6_2026-12-13');
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', 'egy_ne6_retest_state.json');
const L = await import('../lib.mjs');
const RUN_DATE = new Date().toISOString().slice(0, 10);
const st = L.loadState(); st.bookings ||= {};

const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const emds = (res) => Object.values(res?.emdTickets || {}).flat().map(e => e.emdTicketNumber);
const sumTax = (arr) => (arr || []).reduce((a, x) => a + L.amt(x.amount), 0);

const T = {
  81030: '[Reshop] modifyPrice.taxesAndFees is empty while taxDifference > 0',
  81032: '[Eligibility] Wrong PNR and booking token pair is accepted',
  81044: '[Void after Exchange] A reissued PNR cannot be voided (Void 409)',
  81045: '[Reshop] Round trip: outbound can be moved after the inbound date',
  82991: '[Retrieve after Exchange] After a second exchange the first penalty EMD disappears and the total is short',
};

class Ev {
  constructor(id) { this.id = id; this.dir = path.join(ROOT, String(id)); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; this.pnrs = []; }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${label || ep}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: rec.correlationId, 'x-api-key': '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, status: rec.status, cid: rec.correlationId, file });
    console.log(`  ${file} HTTP ${rec.status} cid ${rec.correlationId}${rec.status >= 400 ? ' ' + JSON.stringify(rec.res).slice(0, 220) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log('  >', s); }
  finish(verdict, summary) {
    const md = [`# ADO #${this.id} - ${T[this.id]}`, '', `- Retest date: ${RUN_DATE}, environment ne6 (${L.BASE}), supplier ${L.SUPPLIER}, selector ${L.SELECTOR}`,
      `- **Verdict: ${verdict}**`, `- ${summary}`, `- PNRs: ${this.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided' : 'STILL ACTIVE'})`).join(', ') || 'none'}`, '',
      '## Chain', '', '| # | Step | Endpoint | HTTP | Correlation ID | File |', '|---|---|---|---|---|---|',
      ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.cid} | ${r.file} |`), '', '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ id: this.id, title: T[this.id], env: L.BASE, date: RUN_DATE, verdict, summary, pnrs: this.pnrs.map(({ retrieve0, bookingToken, ...p }) => p), rows: this.rows, obs: this.obs }, null, 1));
    console.log(`VERDICT #${this.id}: ${verdict} :: ${summary}`);
  }
}

async function book(ev, { pax = { ADT: 1 }, journeys, label = '' }) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await L.search({ searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), `${label}Search`);
  if (s.status !== 200 || !s.res?.offers?.length) { ev.note(`Search failed ${s.status} ${JSON.stringify(s.res).slice(0, 200)}`); return null; }
  const ms = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'MS')); const offer = (ms.length ? ms : s.res.offers)[0];
  ev.note(`${label}booked offer ${nm(offer.priceDetails?.totalAmount)}: ${itin(s.res, offer)}`);
  const fc = ev.save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }), `${label}FareConfirm`); if (fc.status !== 200) return null;
  const pp = L.buildPax(pax);
  const ap = ev.save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), `${label}AddPassengerDetails`); if (ap.status !== 200) return null;
  const b = ev.save(await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), `${label}Book`); if (b.status !== 200 || !b.res?.pnr) return null;
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax, journeys, createdAt: new Date().toISOString(), voided: false, ado: ev.id };
  st.bookings[`${ev.id}#${bk.pnr}`] = bk; L.saveState(st); ev.pnrs.push(bk);
  ev.note(`${label}PNR ${bk.pnr} / gdsPNR ${bk.gdsPNR}`);
  const r = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), `${label}Retrieve`); bk.retrieve0 = r.res;
  return bk;
}
async function exchangeFlow(ev, bk, crit, label = '') {
  const o = {};
  o.el = ev.save(await L.eligibility(L.idOf(bk)), `${label}Eligibility`);
  o.rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit, passengers: L.paxArray(bk.pax) }), `${label}Reshop`);
  if (o.rs.status !== 200 || !o.rs.res?.offers?.length) return o;
  o.offer = o.rs.res.offers[0];
  o.rp = ev.save(await L.reprice({ responseId: o.rs.res.responseId, selectedOfferId: o.offer.offerId }), `${label}Reprice`); if (o.rp.status !== 200) return o;
  o.ex = ev.save(await L.exchange({ responseId: o.rp.res.responseId, selectedOfferId: o.rp.res.selectedOffer.offerId }), `${label}Exchange`);
  if (o.ex.res?.bookingToken) { bk.bookingToken = o.ex.res.bookingToken; L.saveState(st); }
  return o;
}
// Void every open ticket. inChain=true saves the calls as chain steps (bug step for #81044), else Cleanup_*.json.
async function voidBooking(ev, bk, inChain = false) {
  const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const open = L.tickets(r.res).filter(t => t.ticketStatus !== 'Voided');
  let v = null;
  if (open.length) v = await L.voidTickets({ ...L.idOf(bk), surName: bk.surName, voidTickets: open.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) });
  const r2 = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(t => t.ticketStatus !== 'Voided');
  bk.voided = !open.length ? r.res?.bookingStatus === 'FullyCanceled' : (v?.status === 200 && left.length === 0);
  if (inChain) { ev.save(r, 'Retrieve_BeforeVoid'); if (v) ev.save(v, 'Void'); ev.save(r2, 'Retrieve_AfterVoid'); }
  else fs.writeFileSync(path.join(ev.dir, `Cleanup_Void_${bk.pnr}_req_res.json`), JSON.stringify({ note: 'Cleanup, not part of the bug chain', retrieveBefore: L.mask(r), void: L.mask(v), retrieveAfter: L.mask(r2) }, null, 2));
  ev.note(`cleanup ${bk.pnr}: Void ${v ? v.status : 'n/a'} cid ${v?.correlationId ?? '-'}; tickets after: ${tk(r2.res) || 'none'}; bookingStatus ${r2.res?.bookingStatus} => ${bk.voided ? 'VOIDED' : 'STILL ACTIVE'}${v && v.status >= 400 ? ' ' + JSON.stringify(v.res).slice(0, 250) : ''}`);
  L.saveState(st); return { v, r2 };
}

const C = {
  async 81030(ev) {
    const bk = await book(ev, { journeys: [['CAI', 'DXB', L.dplus(30)]] }); if (!bk) return ['BLOCKED', 'Booking chain failed'];
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: [{ origin: 'CAI', destination: 'DXB', date: L.dplus(37) }], passengers: L.paxArray(bk.pax) }), 'Reshop');
    const offers = rs.res?.offers || []; if (rs.status !== 200 || !offers.length) return ['BLOCKED', `Reshop ${rs.status}, ${offers.length} offers`];
    const bad = [], withTax = [];
    offers.forEach((o, i) => { const mp = o.modifyPrice || {}; const td = L.amt(mp.taxDifference), s = sumTax(mp.taxesAndFees);
      if (td > 0) { withTax.push(i); if (!(mp.taxesAndFees || []).length) bad.push(`offer${i}: taxDifference ${td} but taxesAndFees []`); else if (!L.eq2(s, td)) bad.push(`offer${i}: taxesAndFees sum ${s} != taxDifference ${td}`); } });
    ev.note(`Reshop: ${offers.length} offers, ${withTax.length} with taxDifference > 0; defects: ${bad.length ? bad.slice(0, 6).join('; ') : 'none'}`);
    const i0 = withTax.length ? withTax[0] : 0; const o0 = offers[i0];
    ev.note(`Reshop offer${i0} modifyPrice: ${JSON.stringify(o0.modifyPrice).slice(0, 700)}`);
    const rp = ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: o0.offerId }), 'Reprice');
    const mp = rp.res?.selectedOffer?.modifyPrice ?? rp.res?.modifyPrice;
    ev.note(`Reprice modifyPrice: ${JSON.stringify(mp).slice(0, 700)}`);
    ev.note('Chain stops after Reprice on purpose (no Exchange) so the PNR can be voided; the bug is in the Reshop response.');
    await voidBooking(ev, bk);
    if (!withTax.length) return ['INCONCLUSIVE', `No Reshop offer had taxDifference > 0 (${offers.length} offers); the empty-list case could not be exercised`];
    const rpOk = L.eq2(sumTax(mp?.taxesAndFees), L.amt(mp?.taxDifference));
    return [bad.length ? 'FAIL' : 'PASS', `Reshop offers with taxDifference > 0: ${withTax.length}; offers with empty/mismatched taxesAndFees: ${bad.length}. Reshop offer${i0} taxDifference ${nm(o0.modifyPrice?.taxDifference)}, taxesAndFees ${(o0.modifyPrice?.taxesAndFees || []).map(x => x.code + '=' + L.amt(x.amount)).join('/') || '[]'}; Reprice taxesAndFees ${(mp?.taxesAndFees || []).map(x => x.code + '=' + L.amt(x.amount)).join('/') || '[]'} vs taxDifference ${L.amt(mp?.taxDifference)} (${rpOk ? 'match' : 'mismatch'})`];
  },
  async 81032(ev) {
    const a = await book(ev, { journeys: [['CAI', 'DXB', L.dplus(30)]], label: 'A_' }); if (!a) return ['BLOCKED', 'Booking A failed'];
    const b = await book(ev, { journeys: [['CAI', 'DXB', L.dplus(31)]], label: 'B_' }); if (!b) { await voidBooking(ev, a); return ['BLOCKED', 'Booking B failed'] }
    const ab = ev.save(await L.eligibility({ pnr: a.pnr, gdsPNR: a.gdsPNR, bookingToken: b.bookingToken }), 'Eligibility_PnrA_TokenB');
    const ba = ev.save(await L.eligibility({ pnr: b.pnr, gdsPNR: b.gdsPNR, bookingToken: a.bookingToken }), 'Eligibility_PnrB_TokenA');
    const ok = ev.save(await L.eligibility(L.idOf(a)), 'Eligibility_Control_PnrA_TokenA');
    const junk = ev.save(await L.eligibility({ pnr: a.pnr, gdsPNR: a.gdsPNR, bookingToken: 'INVALIDTOKEN-QA-20261213' }), 'Eligibility_PnrA_InvalidToken');
    const j = (r) => `HTTP ${r.status} ${JSON.stringify(r.res).slice(0, 180)}`;
    ev.note(`PNR A + token B: ${j(ab)}`); ev.note(`PNR B + token A: ${j(ba)}`); ev.note(`Control A/A: ${j(ok)}`); ev.note(`PNR A + invalid token: ${j(junk)}`);
    ev.note('Developer resolution (ADO comment 2026-12-09, commit 38ff93858): EgyptAir Eligibility ignores the request PNR and identifies the order by bookingToken; a token with no order returns 409.');
    await voidBooking(ev, a); await voidBooking(ev, b);
    const rejected = ab.status >= 400 && ba.status >= 400;
    return [rejected ? 'PASS' : 'FAIL (as designed per dev)', `Mismatched pairs -> HTTP ${ab.status} / ${ba.status} (${rejected ? 'rejected' : 'accepted, isChangeable=' + ab.res?.isChangeable + '/' + ba.res?.isChangeable}); control ${ok.status}; invalid token ${junk.status}${junk.res?.errorCode ? ' ' + junk.res.errorCode : ''}`];
  },
  async 81044(ev) {
    const bk = await book(ev, { journeys: [['CAI', 'DXB', L.dplus(30)]] }); if (!bk) return ['BLOCKED', 'Booking chain failed'];
    const f = await exchangeFlow(ev, bk, [{ origin: 'CAI', destination: 'DXB', date: L.dplus(37) }]);
    if (f.ex?.status !== 200) { await voidBooking(ev, bk); return ['BLOCKED', `Exchange chain stopped: eligibility ${f.el?.status} reshop ${f.rs?.status}/${f.rs?.res?.offers?.length ?? 0} reprice ${f.rp?.status} exchange ${f.ex?.status} ${JSON.stringify(f.ex?.res ?? f.rs?.res).slice(0, 200)}`]; }
    ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange');
    const { v, r2 } = await voidBooking(ev, bk, true);
    ev.note('Developer comment (ADO 2026-12-10): "void is not supported after exchange" (supplier answer).');
    return [bk.voided ? 'PASS' : 'FAIL (supplier limitation per dev)', `Void after exchange -> HTTP ${v?.status}${v?.res?.errorCode ? ' ' + v.res.errorCode : ''} cid ${v?.correlationId}; tickets after: ${tk(r2.res)}; bookingStatus ${r2.res?.bookingStatus}`];
  },
  async 81045(ev) {
    const bk = await book(ev, { journeys: [['CAI', 'DXB', L.dplus(30)], ['DXB', 'CAI', L.dplus(37)]] }); if (!bk) return ['BLOCKED', 'Booking chain failed'];
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const out = L.dplus(44), inb = L.dplus(37);
    const rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: [{ origin: 'CAI', destination: 'DXB', date: out }, { origin: 'DXB', destination: 'CAI', date: inb }], passengers: L.paxArray(bk.pax) }), 'Reshop_OutboundAfterInbound');
    const offers = rs.res?.offers || [];
    const ooo = offers.filter(o => { const s = segsOf(rs.res, o); const ob = s.filter(x => x.origin === 'CAI').map(x => x.departureDateTime).sort()[0], ib = s.filter(x => x.origin === 'DXB').map(x => x.departureDateTime).sort()[0]; return ob && ib && ob > ib; });
    ev.note(`Reshop outbound ${out.slice(0, 10)} / inbound ${inb.slice(0, 10)} -> HTTP ${rs.status}, offers ${offers.length}, out-of-order offers ${ooo.length}${offers[0] ? '; first: ' + itin(rs.res, offers[0]) : ' ' + JSON.stringify(rs.res).slice(0, 250)}`);
    ev.note('Chain stops at Reshop on purpose (no Exchange) so the PNR can be voided.');
    await voidBooking(ev, bk);
    if (rs.status >= 500 || rs.networkError) return ['BLOCKED', `Reshop HTTP ${rs.status}`];
    return [ooo.length ? 'FAIL' : 'PASS', `Reshop with outbound after inbound: HTTP ${rs.status}${rs.res?.errorCode ? ' ' + rs.res.errorCode + ' ' + (rs.res.errorMessage || '') : ''}, ${offers.length} offers, ${ooo.length} out-of-order priced offers`];
  },
  async 82991(ev) {
    const bk = await book(ev, { journeys: [['CAI', 'JED', L.dplus(26)]] }); if (!bk) return ['BLOCKED', 'Booking chain failed'];
    const p0 = bk.retrieve0?.selectedOffer?.priceDetails;
    const f1 = await exchangeFlow(ev, bk, [{ origin: 'CAI', destination: 'JED', date: L.dplus(33) }]);
    if (f1.ex?.status !== 200) { await voidBooking(ev, bk); return ['BLOCKED', `1st exchange stopped: eligibility ${f1.el?.status} reshop ${f1.rs?.status}/${f1.rs?.res?.offers?.length ?? 0} reprice ${f1.rp?.status} exchange ${f1.ex?.status} ${JSON.stringify(f1.ex?.res ?? f1.rs?.res).slice(0, 220)}`]; }
    const r1 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange1');
    const f2 = await exchangeFlow(ev, bk, [{ origin: 'CAI', destination: 'JED', date: L.dplus(40) }], 'Second_');
    const pr = (p) => `total ${L.amt(p?.totalAmount)} = base ${L.amt(p?.totalBaseAmount)} + tax ${L.amt(p?.totalTaxAmount)} + ancillaries ${L.amt(p?.totalAncillariesAmount)}`;
    const p1 = r1.res?.selectedOffer?.priceDetails, e1 = emds(r1.res);
    ev.note(`Before exchange: ${pr(p0)}`); ev.note(`After exchange 1: ${pr(p1)}; EMDs ${e1.join(',') || 'none'}; Exchange1 totalPayable ${nm(f1.ex.res?.totalPayable ?? f1.ex.res?.priceDetails?.totalAmount)}`);
    if (f2.ex?.status !== 200) {
      await voidBooking(ev, bk);
      return ['BLOCKED', `2nd exchange stopped: eligibility ${f2.el?.status} reshop ${f2.rs?.status}/${f2.rs?.res?.offers?.length ?? 0} reprice ${f2.rp?.status} exchange ${f2.ex?.status} ${JSON.stringify(f2.ex?.res ?? f2.rs?.res).slice(0, 260)}`];
    }
    const r2 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange2');
    const p2 = r2.res?.selectedOffer?.priceDetails, e2 = emds(r2.res);
    ev.note(`After exchange 2: ${pr(p2)}; EMDs ${e2.join(',') || 'none'}; emdTickets ${JSON.stringify(r2.res?.emdTickets).slice(0, 600)}`);
    await voidBooking(ev, bk);
    const kept = e1.every(x => e2.includes(x)), grew = e2.length > e1.length, anc = L.amt(p2?.totalAncillariesAmount) > L.amt(p1?.totalAncillariesAmount);
    return [kept && grew && anc ? 'PASS' : 'FAIL', `EMDs after exch1 [${e1.join(',')}] -> after exch2 [${e2.join(',')}] (first kept: ${kept}); totalAncillariesAmount ${L.amt(p1?.totalAncillariesAmount)} -> ${L.amt(p2?.totalAncillariesAmount)}; total ${L.amt(p0?.totalAmount)} -> ${L.amt(p1?.totalAmount)} -> ${L.amt(p2?.totalAmount)}`];
  },
};

async function run(id) {
  const ev = new Ev(id); console.log(`\n=== #${id}: ${T[id]}`);
  let verdict = 'ERROR', summary = '';
  try { [verdict, summary] = await C[id](ev); }
  catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e)); summary = String(e.message || e); for (const bk of ev.pnrs) if (!bk.voided) { try { await voidBooking(ev, bk); } catch {} } }
  ev.finish(verdict, summary);
}
if (WHICH === 'void') {
  for (const bk of Object.values(st.bookings)) { const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName }); console.log(bk.ado, bk.pnr, bk.voided ? 'voided' : 'ACTIVE', r.status, r.res?.bookingStatus, tk(r.res)); }
} else for (const id of WHICH.split(',')) await run(id.trim());
