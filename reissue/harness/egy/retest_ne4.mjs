// EgyptAir Reissue retest on ne4 (2026-12-08): one fresh PNR per bug, full chain from 01_Search, raw evidence (credentials redacted only).
// usage: NDC_API_KEY=... NDC_BASE=<ne4> NDC_SUPPLIER=EgyptAir NDC_SELECTOR=EGY node retest_ne4.mjs <1..9|void> [outRoot]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const WHICH = process.argv[2];
const ROOT = path.resolve(process.argv[3] || '../../../retests/egyptair_notion_retest_ne4_2026-12-08');
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', 'egy_ne4_retest_state.json');
const L = await import('../lib.mjs');
const O = 'CAI', D = 'DXB';
const OUT = L.dplus(30), NEW = L.dplus(37), BACK = L.dplus(37);
const st = L.loadState(); st.bookings ||= {}; st.notes ||= {};

const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const nm = (v) => (v && typeof v === 'object') ? `${v.amount} ${v.currency}` : String(v);

class Ev { // evidence writer for one bug
  constructor(bug) { this.dir = path.join(ROOT, `BUG-${String(bug).padStart(2, '0')}`); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${label || ep}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: rec.correlationId, 'x-api-key': '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, status: rec.status, cid: rec.correlationId, file });
    console.log(`  ${file} HTTP ${rec.status} cid ${rec.correlationId}${rec.status >= 400 ? ' ' + JSON.stringify(rec.res).slice(0, 200) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log('  >', s); }
  finish(bug, title, verdict, summary) {
    const md = [`# BUG-${String(bug).padStart(2, '0')} - ${title}`, '', `- Retest date: 2026-12-08, environment ne4 (${L.BASE}), supplier ${L.SUPPLIER}, selector ${L.SELECTOR}`,
      `- **Verdict: ${verdict}**`, `- ${summary}`, '', '## Chain', '', '| # | Step | Endpoint | HTTP | Correlation ID | File |', '|---|---|---|---|---|---|',
      ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.cid} | ${r.file} |`), '', '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ bug, title, verdict, summary, rows: this.rows, obs: this.obs }, null, 1));
    console.log(`VERDICT BUG-${bug}: ${verdict} :: ${summary}`);
  }
}

// Book a fresh PNR, saving each call. Returns booking object or null.
async function book(ev, { pax = { ADT: 1 }, journeys = [[O, D, OUT]], pick = 'first' } = {}) {
  const crit = journeys.map(([o, d, dt]) => ({ origin: o, destination: d, date: dt }));
  const s = ev.save(await L.search({ searchCriteria: crit, passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search');
  if (s.status !== 200 || !s.res?.offers?.length) { ev.note(`Search failed ${s.status}`); return null; }
  const msOffers = s.res.offers.filter(o => segsOf(s.res, o).every(x => x.marketingCarrierCode === 'MS')); const pool = msOffers.length ? msOffers : s.res.offers;
  const offer = pick === 'max' ? pool.reduce((a, b) => (L.amt(b.priceDetails?.totalAmount) > L.amt(a.priceDetails?.totalAmount) ? b : a)) : pool[0];
  ev.note(`offer price ${nm(offer.priceDetails?.totalAmount)}`);
  ev.note(`booked offer: ${itin(s.res, offer)}`);
  const fc = ev.save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }), 'FareConfirm'); if (fc.status !== 200) return null;
  const pp = L.buildPax(pax);
  const ap = ev.save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), 'AddPassengerDetails'); if (ap.status !== 200) return null;
  const b = ev.save(await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), 'Book'); if (b.status !== 200 || !b.res?.pnr) return null;
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax, createdAt: new Date().toISOString(), voided: false };
  st.bookings[`${ev.dir}#${Object.keys(st.bookings).length}`] = bk; L.saveState(st);
  ev.note(`PNR ${bk.pnr} / gdsPNR ${bk.gdsPNR}`);
  const r = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve'); bk.retrieve0 = r.res;
  return bk;
}
const reshopOne = (bk, date, extra) => L.reshop({ ...L.idOf(bk), searchCriteria: [{ origin: O, destination: D, date }], passengers: L.paxArray(bk.pax), ...extra });
async function exchangeFlow(ev, bk, date, { label = '' } = {}) { // Eligibility -> Reshop -> Reprice -> Exchange; returns {el, rs, rp, ex}
  const out = {};
  out.el = ev.save(await L.eligibility(L.idOf(bk)), `${label}Eligibility`);
  out.rs = ev.save(await reshopOne(bk, date), `${label}Reshop`);
  if (out.rs.status !== 200 || !out.rs.res?.offers?.length) return out;
  out.offer = out.rs.res.offers[0];
  out.rp = ev.save(await L.reprice({ responseId: out.rs.res.responseId, selectedOfferId: out.offer.offerId }), `${label}Reprice`);
  if (out.rp.status !== 200) return out;
  out.ex = ev.save(await L.exchange({ responseId: out.rp.res.responseId, selectedOfferId: out.rp.res.selectedOffer.offerId }), `${label}Exchange`);
  if (out.ex.res?.bookingToken) bk.bookingToken = out.ex.res.bookingToken;
  return out;
}
async function flowCrit(ev, bk, crit, { pickLow = false } = {}) {
  const out = {};
  out.el = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
  out.rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit, passengers: L.paxArray(bk.pax) }), 'Reshop');
  const offers = out.rs.res?.offers || []; if (out.rs.status !== 200 || !offers.length) return out;
  out.offer = pickLow ? offers.reduce((a, b) => (L.amt(b.modifyPrice?.baseDifference) < L.amt(a.modifyPrice?.baseDifference) ? b : a)) : offers[0];
  out.rp = ev.save(await L.reprice({ responseId: out.rs.res.responseId, selectedOfferId: out.offer.offerId }), 'Reprice'); if (out.rp.status !== 200) return out;
  ev.note('Reprice modifyPrice: ' + JSON.stringify(out.rp.res?.selectedOffer?.modifyPrice).slice(0, 500));
  out.ex = ev.save(await L.exchange({ responseId: out.rp.res.responseId, selectedOfferId: out.rp.res.selectedOffer.offerId }), 'Exchange');
  if (out.ex.res?.bookingToken) bk.bookingToken = out.ex.res.bookingToken;
  return out;
}
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const priceOf = (res) => res?.price ?? res?.bookingPrice ?? res?.totalPrice ?? null;
async function cleanup(ev, bk) { // not part of the bug chain: files prefixed Cleanup_
  const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const open = L.tickets(r.res).filter(t => t.ticketStatus !== 'Voided');
  let v = null;
  if (open.length) v = await L.voidTickets({ ...L.idOf(bk), surName: bk.surName, voidTickets: open.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) });
  const r2 = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(t => t.ticketStatus !== 'Voided');
  bk.voided = (!open.length && r.res?.bookingStatus) ? r.res.bookingStatus === 'FullyCanceled' : (v?.status === 200 && left.length === 0);
  const msg = `cleanup ${bk.pnr}: void ${v ? v.status : 'n/a'} cid ${v?.correlationId ?? '-'}, tickets after: ${tk(r2.res) || 'none'}, bookingStatus ${r2.res?.bookingStatus} => ${bk.voided ? 'VOIDED' : 'STILL ACTIVE'}${v && v.status >= 400 ? ' ' + JSON.stringify(v.res).slice(0, 250) : ''}`;
  ev.note(msg); ev.cleanup = { pnr: bk.pnr, voided: bk.voided, voidCid: v?.correlationId, status: v?.status };
  fs.writeFileSync(path.join(ev.dir, 'Cleanup_Void_req_res.json'), JSON.stringify({ void: L.mask(v), retrieveBefore: L.mask(r.res), retrieveAfter: L.mask(r2.res) }, null, 2));
  L.saveState(st);
}

const T = {
  1: 'Retrieve after Exchange - Retrieve shows the OLD ticket number (carrierCode null) instead of the new ticket',
  2: 'Reshop - Offer priceDetails/passengerFareBreakdown do not add up (base/tax 0, currency null)',
  3: 'Reshop - A one-way booking can be reshopped as a round trip',
  4: 'Reshop - A PNR can be reissued only once (penalty EMD treated as a paid ancillary)',
  5: 'Retrieve after Exchange - Booking price shows only the exchange charge (base 0); the new ticket fare is lost',
  6: "Reprice - modifyPrice.taxesAndFees is empty in Reshop and lists the whole ticket's taxes (7566) in Reprice/Exchange",
  7: 'Reprice - Re-collected taxes (E3/Q7/XL = 128 EGP) reported as baseDifference while taxDifference is 0',
  8: 'Eligibility - A wrong pnr/bookingToken pair returns 200 isChangeable=false instead of an error',
  9: 'Reshop - Reshop returns no offers for any booking with more than one passenger',
};

async function run(n) {
  const ev = new Ev(n); console.log(`\n=== BUG-${n}: ${T[n]}`);
  let verdict = 'BLOCKED', summary = '';
  const bk = await book(ev, n === 9 ? { pax: { ADT: 2 } } : {});
  if (!bk) { ev.finish(n, T[n], 'BLOCKED', 'Booking chain failed before the bug step'); return; }
  try {
    if (n === 9) {
      const el = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
      const rs = ev.save(await reshopOne(bk, NEW), 'Reshop'); const cnt = rs.res?.offers?.length ?? 0;
      ev.note(`Reshop (2 ADT) -> HTTP ${rs.status}, offers ${cnt}${rs.status >= 400 ? ', error ' + JSON.stringify(rs.res).slice(0, 250) : ''}`);
      verdict = rs.status === 200 && cnt > 0 ? 'PASS' : 'FAIL'; summary = `2 ADT Reshop returned HTTP ${rs.status} with ${cnt} offers (eligibility ${el.status})`;
    } else if (n === 8) {
      const ev2 = ev; const b2 = await book(ev2, {}); // second valid booking (calls continue the numbering of this chain)
      const mix = ev.save(await L.eligibility({ pnr: bk.pnr, gdsPNR: bk.gdsPNR, bookingToken: b2.bookingToken }), 'Eligibility_PnrA_TokenB');
      const mix2 = ev.save(await L.eligibility({ pnr: b2.pnr, gdsPNR: b2.gdsPNR, bookingToken: bk.bookingToken }), 'Eligibility_PnrB_TokenA');
      const ok = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility_Control_PnrA_TokenA');
      ev.note(`Control (matching pair) HTTP ${ok.status} isChangeable=${ok.res?.isChangeable}`);
      ev.note(`Mismatch A/B HTTP ${mix.status} ${JSON.stringify(mix.res).slice(0, 200)}`); ev.note(`Mismatch B/A HTTP ${mix2.status} ${JSON.stringify(mix2.res).slice(0, 200)}`);
      verdict = (mix.status >= 400 && mix2.status >= 400) ? 'PASS' : 'FAIL';
      summary = `Mismatched pairs returned HTTP ${mix.status} / ${mix2.status}; control ${ok.status} isChangeable=${ok.res?.isChangeable}`;
      await cleanup(ev, b2);
    } else if (n === 3) {
      ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
      const rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: [{ origin: O, destination: D, date: NEW }, { origin: D, destination: O, date: BACK.replace(/^(\d{4}-\d\d-)\d\d/, (m, p) => p + '28') }], passengers: L.paxArray(bk.pax) }), 'Reshop_RoundTripOnOneWay');
      const cnt = rs.res?.offers?.length ?? 0; const js = cnt ? (rs.res.offers[0].offerJourneys || []).length : 0;
      ev.note(`Reshop round-trip criteria on one-way PNR -> HTTP ${rs.status}, offers ${cnt}, journeys in first offer ${js}${cnt ? ': ' + itin(rs.res, rs.res.offers[0]) : ' ' + JSON.stringify(rs.res).slice(0, 250)}`);
      verdict = (rs.status === 200 && cnt > 0 && js > 1) ? 'FAIL' : 'PASS'; summary = `Round-trip Reshop on one-way booking: HTTP ${rs.status}, ${cnt} offers, ${js} journeys in first offer`;
    } else if (n === 2) {
      ev.save(await L.eligibility(L.idOf(bk)), "Eligibility");
      const rs = ev.save(await reshopOne(bk, NEW), "Reshop"); const offers = rs.res?.offers || []; const bad = [];
      offers.forEach((o, i) => {
        const pd = o.priceDetails || {}; const chk = (lab, tot, base, tax) => { const c = [tot, base, tax].map(L.cur); if (c.some(x => !x)) bad.push(lab + " currency null"); if (!L.eq2(L.amt(base) + L.amt(tax), L.amt(tot))) bad.push(lab + " base+tax!=total " + L.amt(base) + "+" + L.amt(tax) + "!=" + L.amt(tot)); if (L.amt(base) === 0 && L.amt(tax) === 0) bad.push(lab + " base and tax 0"); };
        chk("offer" + i + ".priceDetails", pd.totalAmount, pd.totalBaseAmount, pd.totalTaxAmount);
        (o.passengerFareBreakdown || []).forEach((p, j) => chk("offer" + i + ".pfb" + j, p.paxTotalAmount, p.paxBaseAmount, p.paxTotalTaxAmount));
      });
      ev.note("Reshop " + rs.status + ", " + offers.length + " offers checked (priceDetails + passengerFareBreakdown): " + (bad.length ? bad.length + " defects, e.g. " + bad.slice(0, 5).join("; ") : "all have currency, base+tax=total, non-zero"));
      if (offers[0]) ev.note("offer0 priceDetails: " + JSON.stringify(offers[0].priceDetails));
      verdict = rs.status === 200 && offers.length && !bad.length ? "PASS" : "FAIL"; summary = offers.length + " offers; defects: " + bad.length;
    } else {
      // 1,4,5,6,7: exchange flow
      const f = await exchangeFlow(ev, bk, NEW);
      if (!f.ex || f.ex.status !== 200) { verdict = 'BLOCKED'; summary = `Chain stopped: eligibility ${f.el?.status} reshop ${f.rs?.status} reprice ${f.rp?.status} exchange ${f.ex?.status}`; }
      else {
        const r2 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange');
        ev.note(`tickets before: ${tk(bk.retrieve0)}`); ev.note(`tickets after: ${tk(r2.res)}`);
        ev.note(`Reprice modifyPrice: ${JSON.stringify(f.rp.res?.selectedOffer?.modifyPrice ?? f.rp.res?.modifyPrice).slice(0, 900)}`);
        ev.note(`Reshop offer modifyPrice: ${JSON.stringify(f.offer?.modifyPrice).slice(0, 600)}`);
        ev.note(`Exchange response keys: ${Object.keys(f.ex.res || {}).join(',')}`);
        ev.note(`Retrieve priceDetails: ${JSON.stringify(r2.res?.selectedOffer?.priceDetails).slice(0, 700)}`);
        st.last = { n, f: { exKeys: Object.keys(f.ex.res || {}) } };
        const pdA = r2.res?.selectedOffer?.priceDetails, mp = f.rp.res?.selectedOffer?.modifyPrice ?? f.rp.res?.modifyPrice, mpR = f.offer?.modifyPrice;
        const tA = L.tickets(r2.res)[0], tB = L.tickets(bk.retrieve0)[0], taxSum = (mp?.taxesAndFees || []).reduce((a, x) => a + L.amt(x.amount), 0);
        if (n === 1) { verdict = tA && tA.carrierCode && tA.ticketNumber !== tB?.ticketNumber ? "PASS" : "FAIL"; summary = "old ticket " + tB?.ticketNumber + " -> Retrieve after exchange shows " + tA?.carrierCode + "-" + tA?.ticketNumber + " (Exchange response ticket " + L.tickets(f.ex.res)[0]?.ticketNumber + ")"; }
        else if (n === 5) { const base = L.amt(pdA?.totalBaseAmount), tot = L.amt(pdA?.totalAmount); verdict = base > 0 ? "PASS" : "FAIL"; summary = "Retrieve after exchange: totalBase " + base + ", totalTax " + L.amt(pdA?.totalTaxAmount) + ", penalty ancillary " + L.amt(pdA?.totalAncillariesAmount) + ", total " + tot + " (before exchange total " + L.amt(bk.retrieve0?.selectedOffer?.priceDetails?.totalAmount) + ")"; }
        else if (n === 6) { const rsEmpty = (mpR?.taxesAndFees || []).length === 0, td = L.amt(mp?.taxDifference); verdict = (rsEmpty && L.amt(mpR?.taxDifference) > 0) || (taxSum > 3000) ? "FAIL" : "PASS"; summary = "Reshop modifyPrice.taxesAndFees " + (rsEmpty ? "EMPTY" : "listed") + " with taxDifference " + L.amt(mpR?.taxDifference) + "; Reprice taxesAndFees sum " + taxSum + " vs taxDifference " + td + " (bug: whole-ticket 7566)"; }
        else if (n === 7) { const bd = L.amt(mp?.baseDifference), td = L.amt(mp?.taxDifference); verdict = (td === 0 && taxSum > 0) ? "FAIL" : "PASS"; summary = "Reprice baseDifference " + bd + ", taxDifference " + td + ", taxes listed " + (mp?.taxesAndFees || []).map(x => x.code + "=" + L.amt(x.amount)).join("/") + " (sum " + taxSum + ")"; }
        else { verdict = "REVIEW"; summary = "Exchange chain completed"; }
        if (n === 4) {
          const f2 = await exchangeFlow(ev, bk, L.dplus(44), { label: 'Second_' });
          ev.note(`2nd: eligibility ${f2.el?.status} reshop ${f2.rs?.status} offers ${f2.rs?.res?.offers?.length ?? 0} reprice ${f2.rp?.status} exchange ${f2.ex?.status}`);
          verdict = f2.ex?.status === 200 ? 'PASS' : 'FAIL'; summary = `2nd reissue: reshop ${f2.rs?.status}/${f2.rs?.res?.offers?.length ?? 0} offers, reprice ${f2.rp?.status}, exchange ${f2.ex?.status}`;
        }
      }
    }
  } catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e)); verdict = 'ERROR'; }
  await cleanup(ev, bk);
  ev.finish(n, T[n], verdict, summary);
}
async function run10(kind) {
  const ev = new Ev('10' + kind); const title = 'Exchange - 409 could not create the payment (' + ({ a: 'round trip', b: 'multi-city', c: 'negative difference' })[kind] + ')'; console.log('=== ' + title);
  const d = (n) => L.dplus(n);
  const cfg = { a: { journeys: [[O, D, d(30)], [D, O, d(37)]], crit: [{ origin: O, destination: D, date: d(32) }, { origin: D, destination: O, date: d(37) }] },
    b: { journeys: [[O, 'JED', d(30)], [O, D, d(37)]], crit: [{ origin: O, destination: 'JED', date: d(32) }, { origin: O, destination: D, date: d(37) }] },
    c: { journeys: [[O, D, d(30)]], pick: 'max', crit: [{ origin: O, destination: D, date: d(60) }], pickLow: true } }[kind];
  const bk = await book(ev, { journeys: cfg.journeys, pick: cfg.pick });
  if (!bk) { ev.finish('10' + kind, title, 'BLOCKED', 'Booking chain failed before the bug step'); return; }
  let verdict = 'BLOCKED', summary = '';
  try {
    const f = await flowCrit(ev, bk, cfg.crit, { pickLow: cfg.pickLow });
    if (!f.ex) { summary = 'stopped: eligibility ' + f.el?.status + ' reshop ' + f.rs?.status + '/' + (f.rs?.res?.offers?.length ?? 0) + ' offers ' + JSON.stringify(f.rs?.res).slice(0, 200) + ' reprice ' + f.rp?.status; ev.note(summary); }
    else if (f.ex.status === 200) { const r2 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange'); verdict = 'PASS'; summary = 'Exchange 200; baseDifference ' + nm(f.rp.res?.selectedOffer?.modifyPrice?.baseDifference) + '; tickets after: ' + tk(r2.res); ev.note(summary); }
    else { verdict = 'FAIL'; summary = 'Exchange HTTP ' + f.ex.status + ' ' + JSON.stringify(f.ex.res).slice(0, 500); ev.note(summary); }
  } catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e)); verdict = 'ERROR'; }
  await cleanup(ev, bk); ev.finish('10' + kind, title, verdict, summary);
}
if (WHICH.startsWith('10')) { for (const k of WHICH.slice(2) ? [WHICH.slice(2)] : ['a', 'b', 'c']) await run10(k); } else
if (WHICH === 'void') {
  for (const bk of Object.values(st.bookings)) { if (bk.voided) continue; const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName }); console.log(bk.pnr, r.status, r.res?.bookingStatus, tk(r.res)); }
} else for (const n of WHICH.split(',').map(Number)) await run(n);
