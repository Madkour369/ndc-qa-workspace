// Cross-story bug hunt (2026-12-08): scenarios from the bugs under US #66441 / #66442 / #66444, run on one supplier.
// Every case books its own fresh PNR from 01_Search and voids it the same day. Raw evidence, credentials redacted only.
// env: NDC_API_KEY, NDC_BASE, NDC_SUPPLIER, NDC_SELECTOR, HUNT_TAG (EgyptAir|AmadeusNDC), HUNT_O, HUNT_D, HUNT_CARRIERS (comma list, preferred)
// usage: node hunt.mjs AUDIT,LOWER,BADORIGIN,SELECTOR,SUPPLIER,NOKEY,PAXID,SPLIT
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const ROOT = path.resolve('../../../retests/cross_story_bug_hunt_2026-12-08', process.env.HUNT_TAG || 'X');
process.env.NDC_STATE ||= path.join(os.homedir(), '.ndc', `hunt_${process.env.HUNT_TAG}_state.json`);
const L = await import('../lib.mjs');
const O = process.env.HUNT_O || 'CAI', D = process.env.HUNT_D || 'DXB', PREF = (process.env.HUNT_CARRIERS || 'MS').split(',');
const OUT = L.dplus(30), NEW = L.dplus(37);
const st = L.loadState(); st.bookings ||= {}; st.results ||= {};
const segsOf = (res, o) => (o?.offerJourneys || []).map(id => res?.journeys?.[id]).filter(Boolean).flatMap(j => (j.segmentRefIds || []).map(s => res.flightSegments?.[s]).filter(Boolean));
const itin = (res, o) => segsOf(res, o).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.origin}-${s.destination} ${s.departureDateTime}`).join(' | ');
const tk = (res) => L.tickets(res).map(t => `${t.carrierCode}-${t.ticketNumber}(${t.ticketStatus})`).join(', ');
const J = (x, n = 300) => JSON.stringify(x)?.slice(0, n);

class Ev {
  constructor(name) { this.name = name; this.dir = path.join(ROOT, name); fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.rows = []; this.obs = []; this.checks = []; }
  save(rec, label) {
    this.n++; const m = L.mask(rec); const ep = rec.route.split('/').pop();
    const file = `${String(this.n).padStart(2, '0')}_${label || ep}_req_res.json`;
    fs.writeFileSync(path.join(this.dir, file), JSON.stringify({ step: this.n, endpoint: `${rec.method} ${rec.route}`, url: L.BASE + rec.route, environment: L.BASE, supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR,
      executedAtUtc: rec.at, durationMs: rec.ms, correlationId: rec.correlationId, responseCorrelationId: rec.respCorrelationId, httpStatus: rec.status, networkError: rec.networkError,
      request: { headers: { 'Content-Type': 'application/json', 'Client-Id': 'NDC-Core', CorrelationId: rec.correlationId, 'x-api-key': rec.reqHeaders?.['x-api-key'] === '<absent>' ? '<absent>' : '<redacted>' }, body: m.req },
      response: m.res, note: 'Raw staging payload. Only credentials are redacted (x-api-key, bookingToken).' }, null, 2));
    this.rows.push({ n: this.n, step: label || ep, endpoint: `${rec.method} ${rec.route}`, status: rec.status, cid: rec.correlationId, file });
    console.log(`  ${file} HTTP ${rec.status} cid ${rec.correlationId}${rec.status >= 400 ? ' ' + J(rec.res, 220) : ''}`);
    return rec;
  }
  note(s) { this.obs.push(s); console.log('  >', s); }
  check(id, src, ok, detail, cid) { const v = ok === null ? 'N/A' : ok ? 'PASS' : 'FAIL'; this.checks.push({ id, src, verdict: v, detail, cid }); console.log(`  [${v}] ${id} (${src}) ${detail}`); }
  finish(title) {
    const fails = this.checks.filter(c => c.verdict === 'FAIL').length;
    const verdict = this.blocked ? 'BLOCKED' : fails ? 'FAIL' : 'PASS';
    const md = [`# ${process.env.HUNT_TAG} / ${this.name} - ${title}`, '', `- Run 2026-12-08 on ${L.BASE}, supplier ${L.SUPPLIER}, selector ${L.SELECTOR}`, `- **Verdict: ${verdict}**${this.blocked ? ' - ' + this.blocked : ''}`, '',
      '## Checks', '', '| Check | Source bug(s) | Verdict | Detail | Correlation ID |', '|---|---|---|---|---|', ...this.checks.map(c => `| ${c.id} | ${c.src} | ${c.verdict} | ${String(c.detail).replace(/\|/g, '/')} | ${c.cid || ''} |`), '',
      '## Chain', '', '| # | Step | Endpoint | HTTP | Correlation ID | File |', '|---|---|---|---|---|---|', ...this.rows.map(r => `| ${r.n} | ${r.step} | ${r.endpoint} | ${r.status} | ${r.cid} | ${r.file} |`), '',
      '## Observations', '', ...this.obs.map(o => `- ${o}`), ''].join('\n');
    fs.writeFileSync(path.join(this.dir, '_chain.md'), md);
    fs.writeFileSync(path.join(this.dir, '_result.json'), JSON.stringify({ name: this.name, title, verdict, blocked: this.blocked, checks: this.checks, rows: this.rows, obs: this.obs, pnrs: this.pnrs || [] }, null, 1));
    st.results[this.name] = { verdict, fails }; L.saveState(st);
    console.log(`VERDICT ${process.env.HUNT_TAG}/${this.name}: ${verdict}`);
  }
}

async function book(ev, { pax = { ADT: 1 } } = {}) {
  const s = ev.save(await L.search({ searchCriteria: [{ origin: O, destination: D, date: OUT }], passengers: L.paxArray(pax), applyUpselling: false, isDebug: false }), 'Search');
  if (s.status !== 200 || !s.res?.offers?.length) { ev.blocked = `Search ${s.status}, ${s.res?.offers?.length ?? 0} offers`; return null; }
  const good = (o) => segsOf(s.res, o).every(x => PREF.includes(x.marketingCarrierCode));
  const offer = s.res.offers.find(good) || s.res.offers[0];
  ev.note(`booked offer: ${itin(s.res, offer)} (${L.amt(offer.priceDetails?.totalAmount)} ${L.cur(offer.priceDetails?.totalAmount)})`);
  const fc = ev.save(await L.fareConfirm({ responseId: s.res.responseId, selectedOfferId: offer.offerId }), 'FareConfirm'); if (fc.status !== 200) { ev.blocked = `FareConfirm ${fc.status}`; return null; }
  const pp = L.buildPax(pax);
  const ap = ev.save(await L.addPax({ responseId: fc.res.responseId, selectedOfferId: fc.res.selectedOffer.offerId, passengersList: pp.passengersList, contactsList: pp.contactsList }), 'AddPassengerDetails'); if (ap.status !== 200) { ev.blocked = `AddPassengerDetails ${ap.status}`; return null; }
  const b = ev.save(await L.book({ responseId: ap.res.responseId, selectedOfferId: ap.res.offerId, selectedBundles: null }), 'Book'); if (b.status !== 200 || !b.res?.pnr) { ev.blocked = `Book ${b.status}`; return null; }
  const bk = { pnr: b.res.pnr, gdsPNR: b.res.gdsPNR ?? b.res.gdsPnr, bookingToken: b.res.bookingToken, surName: pp.surName, pax, case: ev.name, voided: false, book: b.res };
  st.bookings[`${ev.name}#${bk.pnr}`] = { ...bk, book: undefined }; L.saveState(st); (ev.pnrs ||= []).push(bk.pnr);
  ev.note(`PNR ${bk.pnr} / gdsPNR ${bk.gdsPNR || '-'}`);
  const r = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve'); bk.r0 = r;
  return bk;
}
async function cleanup(ev, bk) {
  const r = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const open = L.tickets(r.res).filter(t => t.ticketStatus !== 'Voided');
  let v = null;
  if (open.length) v = await L.voidTickets({ ...L.idOf(bk), surName: bk.surName, voidTickets: open.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) });
  const r2 = await L.retrieve({ ...L.idOf(bk), surName: bk.surName });
  const left = L.tickets(r2.res).filter(t => t.ticketStatus !== 'Voided');
  bk.voided = open.length ? (v?.status === 200 && (left.length === 0 || r2.status >= 400)) : true;
  ev.note(`cleanup ${bk.pnr}: void ${v ? v.status : 'n/a'} cid ${v?.correlationId ?? '-'}; after: ${tk(r2.res) || 'no tickets'} (retrieve ${r2.status}) => ${bk.voided ? 'VOIDED' : 'STILL ACTIVE'}${v && v.status >= 400 ? ' ' + J(v.res, 200) : ''}`);
  fs.writeFileSync(path.join(ev.dir, `Cleanup_Void_${bk.pnr}.json`), JSON.stringify({ void: v && L.mask(v), retrieveAfter: L.mask(r2.res) }, null, 2));
  const k = Object.keys(st.bookings).find(x => x.endsWith('#' + bk.pnr)); if (k) { st.bookings[k].voided = bk.voided; st.bookings[k].voidCid = v?.correlationId; } L.saveState(st);
}
const crit = (o = O, d = D, dt = NEW) => [{ origin: o, destination: d, date: dt }];
const amounts = (obj, p = '$', out = []) => { if (Array.isArray(obj)) obj.forEach((x, i) => amounts(x, `${p}[${i}]`, out)); else if (obj && typeof obj === 'object') { if (typeof obj.amount === 'number' && 'currency' in obj) out.push([p, obj.amount, obj.currency]); else for (const [k, v] of Object.entries(obj)) amounts(v, `${p}.${k}`, out); } return out; };
const dec2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const findKeys = (obj, key, p = '$', out = []) => { if (Array.isArray(obj)) obj.forEach((x, i) => findKeys(x, key, `${p}[${i}]`, out)); else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) { if (k === key) out.push([`${p}.${k}`, v]); findKeys(v, key, `${p}.${k}`, out); } return out; };

const CASES = {
  AUDIT: { title: 'Response-contract audit of a full 1-ADT reissue chain', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    const r0 = bk.r0.res;
    ev.check('RETRIEVE-TICKETINGDATE', '77848', r0?.ticketingDate != null, `Retrieve before reissue ticketingDate=${J(r0?.ticketingDate)}`, bk.r0.correlationId);
    const el = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    ev.note(`Eligibility ${el.status} ${J(el.res, 200)}`);
    const rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit(), passengers: L.paxArray(bk.pax) }), 'Reshop');
    const offers = rs.res?.offers || [];
    if (rs.status !== 200 || !offers.length) { ev.blocked = `Reshop ${rs.status} with ${offers.length} offers: ${J(rs.res, 250)}`; return [bk]; }
    ev.note(`Reshop offers ${offers.length}; response keys ${Object.keys(rs.res).join(',')}; offer keys ${Object.keys(offers[0]).join(',')}`);
    // route/date
    const off = offers.filter(o => { const sg = segsOf(rs.res, o); return !sg.length || sg[0].origin !== O || sg[sg.length - 1].destination !== D || !String(sg[0].departureDateTime).startsWith(NEW.slice(0, 10)); });
    ev.check('RESHOP-ROUTE-DATE', '69213, 68865', off.length === 0, `${off.length}/${offers.length} offers not ${O}-${D} on ${NEW.slice(0, 10)}${off[0] ? ': e.g. ' + itin(rs.res, off[0]) : ''}`, rs.correlationId);
    // rules and penalties
    const rp_ = findKeys(rs.res, 'rulesAndPenalties'); const hasEx = rp_.some(([, v]) => /exchange|change|reissue/i.test(J(v, 5000)));
    ev.check('RESHOP-RULES', '69240, 69132, 68772', rp_.length ? hasEx : false, rp_.length ? `rulesAndPenalties present (${rp_.length}); exchange/change rule ${hasEx ? 'found' : 'NOT found'}: ${J(rp_[0][1], 200)}` : 'no rulesAndPenalties anywhere in the Reshop response', rs.correlationId);
    // baggage refs
    const bagRefs = findKeys(offers, 'baggageDetailsRefId').map(([, v]) => v); const nullBag = bagRefs.filter(v => v == null).length; const badBag = bagRefs.filter(v => v != null && !rs.res.baggageDetails?.[v]).length;
    ev.check('RESHOP-BAGGAGE', '68773', bagRefs.length > 0 && nullBag === 0 && badBag === 0, `${bagRefs.length} baggageDetailsRefId: ${nullBag} null, ${badBag} not in baggageDetails; baggageDetails=${J(rs.res.baggageDetails, 120)}`, rs.correlationId);
    // isRepriceRequired
    const irr = [...new Set(offers.map(o => o.isRepriceRequired))];
    ev.check('RESHOP-ISREPRICEREQUIRED', '68774', irr.length === 1 && irr[0] === true, `isRepriceRequired values: ${J(irr)}`, rs.correlationId);
    // same fare family -> same penalty
    const byPc = {}; offers.forEach(o => { const pc = o.passengerFareBreakdown?.[0]?.segmentDetails?.map(s => s.priceClassRefId).join('+'); (byPc[pc] ||= new Set()).add(L.amt(o.modifyPrice?.penalty)); });
    const mixed = Object.entries(byPc).filter(([, s]) => s.size > 1);
    ev.check('RESHOP-PENALTY-PER-FAMILY', '78793, 78480', mixed.length === 0, mixed.length ? `fare families with different penalties: ${mixed.map(([k, s]) => k + '=' + [...s].join('/')).join('; ')}` : `penalties per fare family: ${Object.entries(byPc).map(([k, s]) => k + '=' + [...s].join('/')).join('; ')}`, rs.correlationId);
    // modifyPrice arithmetic
    const mpBad = offers.filter(o => { const m = o.modifyPrice || {}; return !L.eq2(L.amt(m.baseDifference) + L.amt(m.taxDifference), L.amt(m.totalPayableWithoutPenalty)) || !L.eq2(L.amt(m.totalPayableWithoutPenalty) + L.amt(m.penalty), L.amt(m.totalPayable)); });
    ev.check('RESHOP-MODIFYPRICE-ADDS-UP', '68628, 78792', mpBad.length === 0, `${mpBad.length}/${offers.length} offers where base+tax != totalPayableWithoutPenalty or +penalty != totalPayable${mpBad[0] ? ': ' + J(mpBad[0].modifyPrice, 250) : ''}`, rs.correlationId);
    const chosen = offers.find(o => segsOf(rs.res, o).every(x => PREF.includes(x.marketingCarrierCode))) || offers[0];
    ev.note(`chosen Reshop offer: ${itin(rs.res, chosen)} modifyPrice ${J(chosen.modifyPrice, 300)}`);
    const rp = ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: chosen.offerId }), 'Reprice');
    if (rp.status !== 200) { ev.blocked = `Reprice ${rp.status}: ${J(rp.res, 250)}`; return [bk]; }
    const so = rp.res.selectedOffer || {};
    ev.check('REPRICE-TOTAL-EQ-RESHOP', '73927', L.eq2(L.amt(so.priceDetails?.totalAmount), L.amt(chosen.priceDetails?.totalAmount)), `Reshop offer total ${L.amt(chosen.priceDetails?.totalAmount)} vs Reprice total ${L.amt(so.priceDetails?.totalAmount)}`, rp.correlationId);
    const mpKeys = ['baseDifference', 'taxDifference', 'penalty', 'totalPayable', 'totalPayableWithoutPenalty'];
    const mpDiff = mpKeys.filter(k => !L.eq2(L.amt(so.modifyPrice?.[k]), L.amt(chosen.modifyPrice?.[k])));
    ev.check('REPRICE-MODIFYPRICE-EQ-RESHOP', '73929', mpDiff.length === 0, mpDiff.length ? mpDiff.map(k => `${k} ${L.amt(chosen.modifyPrice?.[k])} -> ${L.amt(so.modifyPrice?.[k])}`).join('; ') : 'all modifyPrice amounts equal', rp.correlationId);
    const ex = ev.save(await L.exchange({ responseId: rp.res.responseId, selectedOfferId: so.offerId }), 'Exchange');
    if (ex.res?.bookingToken) bk.bookingToken = ex.res.bookingToken;
    if (ex.status !== 200) { ev.blocked = `Exchange ${ex.status}: ${J(ex.res, 300)}`; return [bk]; }
    const e = ex.res;
    ev.note(`Exchange keys: ${Object.keys(e).join(',')}`);
    ev.check('EXCHANGE-VOIDCAPABILITY', '68540, 75240', 'voidCapability' in e && e.voidCapability != null, `voidCapability ${'voidCapability' in e ? '=' + J(e.voidCapability) : 'MISSING from the Exchange response'}`, ex.correlationId);
    ev.check('EXCHANGE-DATES', '68542, 68784', e.creationDate != null && e.ticketingDate != null, `creationDate=${J(e.creationDate)} ticketingDate=${J(e.ticketingDate)}`, ex.correlationId);
    const pd = e.selectedOffer?.priceDetails || {}; const pfb = e.selectedOffer?.passengerFareBreakdown || [];
    const sumPax = pfb.reduce((a, p) => a + L.amt(p.paxTotalAmount) * (p.passengerQuantity || 1), 0);
    const recOk = L.eq2(L.amt(pd.totalBaseAmount) + L.amt(pd.totalTaxAmount) + (L.amt(pd.totalAncillariesAmount) || 0) + (L.amt(pd.totalSelectedSeatsAmount) || 0), L.amt(pd.totalAmount));
    ev.check('EXCHANGE-PRICE-RECONCILES', '69242, 69173, 79402, 73931', recOk && (pfb.length === 0 || L.eq2(sumPax, L.amt(pd.totalAmount))), `base ${L.amt(pd.totalBaseAmount)} + tax ${L.amt(pd.totalTaxAmount)} + anc ${L.amt(pd.totalAncillariesAmount) || 0} vs total ${L.amt(pd.totalAmount)}; passenger totals ${sumPax}`, ex.correlationId);
    const exSeg = segsOf(e, e.selectedOffer).map(s => s.marketingCarrierCode + s.marketingFlightNumber + ' ' + s.departureDateTime).join(' | '), rpSeg = segsOf(rp.res, so).map(s => s.marketingCarrierCode + s.marketingFlightNumber + ' ' + s.departureDateTime).join(' | ');
    ev.check('EXCHANGE-OFFER-EQ-REPRICE', '80983', (!exSeg || exSeg === rpSeg) && (e.selectedOffer?.modifyPrice == null || L.eq2(L.amt(e.selectedOffer.modifyPrice.totalPayable), L.amt(so.modifyPrice?.totalPayable))), `Reprice flights [${rpSeg}] vs Exchange [${exSeg}]; totalPayable ${L.amt(so.modifyPrice?.totalPayable)} vs ${L.amt(e.selectedOffer?.modifyPrice?.totalPayable)}`, ex.correlationId);
    const refs = findKeys(e, 'passengerRefId').filter(([, v]) => v === '' || v == null);
    ev.check('EXCHANGE-PASSENGERREFID', '77846', refs.length === 0, `${findKeys(e, 'passengerRefId').length} passengerRefId fields, ${refs.length} empty/null${refs[0] ? ' at ' + refs[0][0] : ''}`, ex.correlationId);
    const exBag = findKeys(e, 'baggageDetailsRefId').map(([, v]) => v).filter(v => v != null && !e.baggageDetails?.[v]);
    ev.check('EXCHANGE-BAGGAGE-REFS', '68545', exBag.length === 0, exBag.length ? `refs not in baggageDetails: ${exBag.join(',')}` : 'all baggage refs resolve', ex.correlationId);
    const curB = [...new Set(amounts(bk.book).map(a => a[2]))], curE = [...new Set(amounts(e).map(a => a[2]))];
    ev.check('CURRENCY-BOOK-EQ-EXCHANGE', '68543', curB.join() === curE.join(), `Book currencies ${curB} vs Exchange ${curE}`, ex.correlationId);
    const decBad = [...amounts(rs.res), ...amounts(rp.res), ...amounts(e)].filter(a => !dec2(a[1]));
    ev.check('AMOUNTS-2-DECIMALS', '78794', decBad.length === 0, decBad.length ? `${decBad.length} amounts with >2 decimals, e.g. ${decBad.slice(0, 3).map(a => a[0] + '=' + a[1]).join('; ')}` : 'all amounts have at most 2 decimals', rs.correlationId);
    const r2 = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_AfterExchange');
    const segs = Object.values(r2.res?.flightSegments || {}).map(s => `${s.marketingCarrierCode}${s.marketingFlightNumber} ${s.departureDateTime}`);
    const oldSeg = segs.filter(s => s.includes(OUT.slice(0, 10)));
    const oldTk = L.tickets(r0).map(t => t.ticketNumber).filter(n => L.tickets(r2.res).some(t => t.ticketNumber === n));
    ev.check('RETRIEVE-AFTER-ONLY-NEW', '69165, 69183, 68777, 75291', oldSeg.length === 0 && oldTk.length === 0, `segments after: ${segs.join(' | ')}; tickets ${tk(r2.res)}; old segments ${oldSeg.length}, old tickets still listed ${oldTk.length}`, r2.correlationId);
    ev.check('RETRIEVE-AFTER-VOIDCAPABILITY', '68627', r2.res?.voidCapability != null && !/none/i.test(J(r2.res?.voidCapability)), `Retrieve voidCapability=${J(r2.res?.voidCapability)}`, r2.correlationId);
    return [bk];
  } },
  LOWER: { title: 'Reshop with lowercase airport codes (source 75239 AJet, 69131 Aegean)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const up = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit(), passengers: L.paxArray(bk.pax) }), 'Reshop_Uppercase');
    const lo = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit(O.toLowerCase(), D.toLowerCase()), passengers: L.paxArray(bk.pax) }), 'Reshop_Lowercase');
    const nu = up.res?.offers?.length ?? 0, nl = lo.res?.offers?.length ?? 0;
    ev.check('RESHOP-LOWERCASE', '75239, 69131', (lo.status === 200 && nl > 0) || lo.status === 400, `uppercase ${up.status}/${nu} offers; lowercase ${lo.status}/${nl} offers ${lo.status >= 400 ? J(lo.res, 250) : ''}`, lo.correlationId);
    return [bk];
  } },
  BADORIGIN: { title: 'Reshop with an unknown origin airport (source 68621, 68613 OmanAir)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const r = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit('ZZZ', D), passengers: L.paxArray(bk.pax) }), 'Reshop_UnknownOrigin');
    ev.check('RESHOP-UNKNOWN-ORIGIN', '68621, 68613', (r.status === 200 && !(r.res?.offers?.length)) || r.status === 400, `HTTP ${r.status} offers ${r.res?.offers?.length ?? 0} ${r.status >= 400 ? J(r.res, 400) : ''}`, r.correlationId);
    return [bk];
  } },
  SELECTOR: { title: 'Eligibility with an unknown credentialsSelector (source 69129 Aegean)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    const r = ev.save(await L.call('POST', 'api/v2/Reissue/Eligibility', { supplier: L.SUPPLIER, credentialsSelector: 'ZZZ', ...L.idOf(bk) }), 'Eligibility_UnknownSelector');
    ev.check('ELIGIBILITY-UNKNOWN-SELECTOR', '69129', r.status === 400, `HTTP ${r.status} ${J(r.res, 400)}`, r.correlationId);
    return [bk];
  } },
  SUPPLIER: { title: 'Reshop with supplier = -1 (source 75288 AJet)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    const r = ev.save(await L.call('POST', 'api/v2/Reissue/Reshop', { supplier: '-1', credentialsSelector: L.SELECTOR, ...L.idOf(bk), searchCriteria: crit(), passengers: L.paxArray(bk.pax) }), 'Reshop_SupplierMinus1');
    ev.check('RESHOP-SUPPLIER-MINUS1', '75288', r.status === 400, `HTTP ${r.status} ${J(r.res, 400)}`, r.correlationId);
    return [bk];
  } },
  NOKEY: { title: 'Retrieve without / with an invalid x-api-key (source 69136 Aegean)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    const body = { supplier: L.SUPPLIER, credentialsSelector: L.SELECTOR, ...L.idOf(bk), surName: bk.surName };
    const a = ev.save(await L.call('POST', 'api/v2/FlightBooking/Retrieve', body, { key: 'omit' }), 'Retrieve_NoApiKey');
    const b = ev.save(await L.call('POST', 'api/v2/FlightBooking/Retrieve', body, { key: 'invalid-key-0000' }), 'Retrieve_InvalidApiKey');
    const leak = (r) => r.status === 200 || /"pnr"|passengersList/.test(J(r.res, 100000));
    ev.check('RETRIEVE-NO-KEY', '69136', a.status === 401 && !leak(a), `no key -> HTTP ${a.status} ${J(a.res, 150)}`, a.correlationId);
    ev.check('RETRIEVE-INVALID-KEY', '69136', b.status === 401 && !leak(b), `invalid key -> HTTP ${b.status} ${J(b.res, 150)}`, b.correlationId);
    return [bk];
  } },
  PAXID: { title: 'Reshop with special-character paxIds reflected in errors (source 74909 AJet, 80806 OmanAir)', async run(ev) {
    const bk = await book(ev); if (!bk) return [];
    ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility');
    const payloads = [["'; DROP TABLE--", 'Sql'], ['<script>alert(1)</script>', 'Html'], ['A'.repeat(600), 'Long600']];
    for (const [p, tag] of payloads) {
      const r = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit(), passengers: [{ passengerTypeCode: 'ADT', count: 1, paxIds: [p] }] }), `Reshop_PaxId_${tag}`);
      const refl = J(r.res, 100000).includes(p.slice(0, 40).replace(/"/g, '\\"')) || J(r.res, 100000).includes(p.slice(0, 40));
      ev.check(`RESHOP-PAXID-${tag.toUpperCase()}`, '74909, 80806', r.status >= 400 && r.status < 500 && !refl, `HTTP ${r.status}; value reflected: ${refl}; ${J(r.res, 260)}`, r.correlationId);
    }
    return [bk];
  } },
  SPLIT: { title: 'Split one of two adults via Reshop paxIds (source 74413 AJet, 80774/80784/80981 OmanAir; TC 79714/79699)', async run(ev) {
    const bk = await book(ev, { pax: { ADT: 2 } }); if (!bk) return [];
    const ids = Object.entries(bk.r0.res?.passengersList || {}).map(([k, p]) => [k, p.passengerTypeCode]);
    ev.note(`passengers in Retrieve: ${J(ids)}; isSplitPnrSupported=${J(bk.r0.res?.isSplitPnrSupported)}`);
    const el = ev.save(await L.eligibility(L.idOf(bk)), 'Eligibility'); const sup = el.res?.isSplitSupported;
    ev.note(`Eligibility ${el.status} ${J(el.res, 200)}`);
    const mover = ids[1]?.[0];
    const rs = ev.save(await L.reshop({ ...L.idOf(bk), searchCriteria: crit(), passengers: [{ passengerTypeCode: 'ADT', count: 1, paxIds: [mover] }] }), 'Reshop_Split_1of2');
    const n = rs.res?.offers?.length ?? 0;
    if (sup !== true) {
      ev.check('SPLIT-REJECTED-WHEN-UNSUPPORTED', '79699 (TC), 80981', rs.status === 409 && !/<\?xml|soap/i.test(J(rs.res, 100000)), `isSplitSupported=${J(sup)}; partial Reshop -> HTTP ${rs.status}, ${n} offers ${J(rs.res, 300)}`, rs.correlationId);
      return [bk];
    }
    const per = rs.res?.offers?.[0]?.passengerFareBreakdown?.map(p => `${p.passengerTypeCode}x${p.passengerQuantity ?? '?'}`).join(',');
    ev.check('SPLIT-RESHOP-ONE-ADULT', '79714 (TC)', rs.status === 200 && n > 0, `HTTP ${rs.status}, ${n} offers, first offer priced for ${per} ${rs.status >= 400 ? J(rs.res, 300) : ''}`, rs.correlationId);
    if (rs.status !== 200 || !n) return [bk];
    const rp = ev.save(await L.reprice({ responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }), 'Reprice_Split');
    if (rp.status !== 200) { ev.check('SPLIT-REPRICE', '79683 (TC)', false, `HTTP ${rp.status} ${J(rp.res, 300)}`, rp.correlationId); return [bk]; }
    const ex = ev.save(await L.exchange({ responseId: rp.res.responseId, selectedOfferId: rp.res.selectedOffer.offerId }), 'Exchange_Split');
    const raw = /<\?xml|soap:|Envelope/i.test(J(ex.res, 200000));
    ev.check('SPLIT-EXCHANGE', '74413, 80774, 80981', ex.status === 200 && ex.res?.pnr && ex.res.pnr !== bk.pnr && ex.res.originalPnr === bk.pnr, `HTTP ${ex.status}; pnr ${ex.res?.pnr}; originalPnr ${ex.res?.originalPnr}${ex.status >= 400 ? ' ' + J(ex.res, 400) : ''}`, ex.correlationId);
    ev.check('SPLIT-ERROR-NO-RAW-SUPPLIER-XML', '80784', !raw, raw ? 'raw supplier XML/SOAP present in the response' : 'no raw supplier XML', ex.correlationId);
    const out = [bk];
    if (ex.status === 200 && ex.res?.pnr && ex.res.pnr !== bk.pnr) {
      const child = { pnr: ex.res.pnr, gdsPNR: ex.res.gdsPNR, bookingToken: ex.res.bookingToken, surName: bk.surName, case: ev.name };
      st.bookings[`${ev.name}#${child.pnr}`] = { ...child }; L.saveState(st); ev.pnrs.push(child.pnr);
      const rc = ev.save(await L.retrieve({ ...L.idOf(child), surName: child.surName }), 'Retrieve_NewPNR');
      const rpar = ev.save(await L.retrieve({ ...L.idOf(bk), surName: bk.surName }), 'Retrieve_ParentPNR');
      const cp = Object.keys(rc.res?.passengersList || {}), pp = Object.keys(rpar.res?.passengersList || {});
      ev.check('SPLIT-RETRIEVE-BOTH', '79688, 79689 (TC)', cp.length === 1 && pp.length === 1, `new PNR passengers ${J(cp)} tickets ${tk(rc.res)}; parent passengers ${J(pp)} tickets ${tk(rpar.res)}`, rc.correlationId);
      out.push(child);
    }
    return out;
  } },
};
for (const name of process.argv[2].split(',')) {
  const c = CASES[name]; const ev = new Ev(name); console.log(`\n=== ${process.env.HUNT_TAG} / ${name}: ${c.title}`);
  let bks = [];
  try { bks = await c.run(ev); } catch (e) { ev.note('HARNESS ERROR ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); ev.blocked = 'harness error'; }
  for (const b of bks.reverse()) await cleanup(ev, b);
  ev.finish(c.title);
}
