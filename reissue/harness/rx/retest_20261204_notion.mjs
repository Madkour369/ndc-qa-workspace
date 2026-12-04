// Build the Notion payloads for the 2026-12-04 retest: a dated section per RXQC-2..27 page and new rows RXQC-28+.
// Output: reports/riyadhair_ne7_retest_2026-12-04_notion.json. Leak-scanned against the real secrets; nothing unmasked is written.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { L, st, WS } from './cfg.mjs';
const REP = path.join(WS, 'reports');
const R = JSON.parse(fs.readFileSync(path.join(REP, 'riyadhair_ne7_retest_2026-12-04.json'), 'utf8'));
const EVD = 'reissue/evidence/riyadhair-ne7/retest-2026-12-04';
const calls = fs.readFileSync(path.join(WS, 'evidence', 'riyadhair-ne7', 'retest-2026-12-04', 'calls.masked.jsonl'), 'utf8').split('\n').filter(Boolean).map(JSON.parse);
const byCid = (cid) => calls.find(c => c.correlationId === cid);
const j = (o) => L.maskText(JSON.stringify(o, null, 1));
const NEXT = {
  'BLOCKED (ne7 environment)': 'Re-run on ne7 after RXQC-28 is fixed (and the dev commits are deployed). Status left unchanged for the QC owner.',
  'UNCHANGED (out of scope – booking service)': 'Behaviour unchanged; stays out of scope (booking-team ticket). Status left unchanged.',
  'UNCHANGED (out of scope – seat service)': 'Behaviour unchanged; stays out of scope (seat-service feature ticket). Status left unchanged.',
  'NOT RETESTED (no reissued ticket)': 'Needs a reissued ticket; re-run after RXQC-28 is fixed. Status left unchanged.',
  'NOT RETESTED (out of scope – other supplier)': 'Not part of the RiyadhAir run. Status left unchanged.',
  'STILL BLOCKED (test data + ne7 environment)': 'Still needs a partly flown booking. Status left unchanged.',
};
const section = (r) => [
  `## [Retest 2026-12-04] ${r.result}`,
  `**Env:** [Env: ne7] ${R.host} · supplier RiyadhAir · credentialsSelector KSA · run by QC automation (masked).`,
  `**Result:** ${r.result}. ${r.note}`,
  `**HTTP:** ${r.http.length ? r.http.join(', ') : 'no request sent'}  ·  **Correlation IDs:** ${r.cids.length ? r.cids.map(c => '`' + c + '`').join(' ') : 'n/a'}`,
  `**Developer position (comments up to 2026-12-04):** ${r.dev}`,
  `**Next step:** ${NEXT[r.result] || 'QC owner to review.'}${r.evidence ? ` Local evidence: \`${r.evidence}\`.` : ''}`,
  ...(r.excerpt ? ['```json', r.excerpt, '```'] : []),
].join('\n');
const retest = R.rows.map(r => ({ id: r.id, pageId: r.pageId, content: section(r) }));

// ---------- new rows ----------
const A = st.bookings.A1;
const elig = calls.filter(c => /Reissue\/Eligibility$/.test(c.route) && c.status === 409 && c.req?.credentialsSelector === 'KSA')[0];
const rsh = calls.filter(c => /Reissue\/Reshop$/.test(c.route) && c.status === 409 && c.req?.credentialsSelector === 'KSA')[0];
const rpr = calls.filter(c => /Reissue\/Reprice$/.test(c.route) && c.status === 409)[0];
const om = calls.find(c => /Reissue\/Eligibility$/.test(c.route) && c.req?.supplier === 'OmanAirV17');
const shortRes = (c) => ({ status: c.status, body: Object.fromEntries(Object.entries(c.res).filter(([k]) => !/^Original/.test(k))) });
const pair = (c, label) => ({ step: label, request: { route: c.route, at: c.at, CorrelationId: c.correlationId, 'x-api-key': '<masked>', body: c.req }, response: shortRes(c) });
const bkA = calls.find(c => /FlightBooking\/Book$/.test(c.route) && c.res?.pnr === A.pnr);
const rtA = calls.find(c => /FlightBooking\/Retrieve$/.test(c.route) && c.status === 200 && c.res?.pnr === A.pnr);
const fcA = calls.filter(c => /FareConfirm$/.test(c.route) && c.case === 'ARRANGE-A1')[0];
const srA = calls.filter(c => /FlightSearch\/Search$/.test(c.route) && c.case === 'ARRANGE-A1')[0];
const offA = srA.res.offers.find(o => o.offerId === fcA.req.selectedOfferId);
const pcOf = (res, o) => res.priceClasses?.[o.passengerFareBreakdown[0].segmentDetails[0].priceClassRefId];
const flagView = (label, c, o) => ({ step: label, CorrelationId: c.correlationId, at: c.at, refundability: o.refundability, segmentDetails: o.passengerFareBreakdown[0].segmentDetails, priceClass: pcOf(c.res, o) });
const p28 = j([pair(elig, 'Eligibility (KSA, own booking)'), pair(rsh, 'Reshop (KSA)'), pair(rpr, 'Reprice (any ids)'), { step: 'Control: same route for OmanAirV17 reaches request validation', CorrelationId: om?.correlationId, response: om ? shortRes(om) : null }]);
const p29 = j([{ step: 'V2 Search, chosen offer', CorrelationId: srA.correlationId, segmentDetails: offA.passengerFareBreakdown[0].segmentDetails }, { step: 'Retrieve after Book', CorrelationId: rtA.correlationId, segmentDetails: rtA.res.selectedOffer.passengerFareBreakdown[0].segmentDetails },
  { step: 'Count over every 200 response of both runs (2026-12-02 and 2026-12-04)', rbd: 'null in every segmentDetails of Search, FareConfirm, Book, Hold, Retrieve, Reshop (4690), Reprice, Exchange, PnrReprice, BookAfterHold, FareCheck', fareBasisCode: 'not present in any response' }]);
const p30 = j([{ step: 'Search (chosen offer)', CorrelationId: srA.correlationId, refundability: offA.refundability }, { step: 'FareConfirm', CorrelationId: fcA.correlationId, refundability: fcA.res.selectedOffer.refundability },
  { step: 'Book', CorrelationId: bkA.correlationId, refundability: bkA.res.selectedOffer.refundability }, { step: 'Retrieve after Book', CorrelationId: rtA.correlationId, refundability: rtA.res.selectedOffer.refundability, priceClassRules: pcOf(rtA.res, rtA.res.selectedOffer).rulesAndPenalties.filter(x => /Cancellation/.test(x)) },
  { step: 'Counts on 2026-12-02 (all 200 responses)', Book: 'NotRefundable x21', Hold: 'NotRefundable x5', BookAfterHold: 'NotRefundable x2', Search: 'UnKnown x1823', FareConfirm: 'UnKnown x29', Retrieve: 'UnKnown x127', Exchange: 'UnKnown x29' }]);
const p31 = j([flagView('Search (chosen offer)', srA, offA), flagView('Retrieve after Book (same fare)', rtA, rtA.res.selectedOffer)].map(x => ({ step: x.step, CorrelationId: x.CorrelationId, priceClassName: x.priceClass.priceClassName, rulesAndPenalties: x.priceClass.rulesAndPenalties })));
const ENVP = '[Env: ne7]';
const base = { Environment: 'ne9', 'date:Found on:start': '2026-12-04', 'date:Found on:is_datetime': 0 };
const newRows = [
  { key: 'NEW-ENV', properties: { ...base, Title: '[Eligibility] ne7: every Riyadh Air Reissue call returns 409 OperationNotSupported "RiyadhAir does not exists" (regression since 2026-12-02)', Status: 'New', Severity: 'Critical', Type: 'Functional', Step: 'Eligibility', Scope: 'In scope', PNR: A.pnr,
      'Steps to reproduce': `${ENVP} 1) Book RiyadhAir / KSA, 1 ADT RUH-JED 2027-01-03 Economy Smart (PNR Q63GCK, Book 200, ticketed). 2) POST api/v2/Reissue/Eligibility {supplier RiyadhAir, credentialsSelector KSA, pnr, gdsPNR, bookingToken}. 3) POST api/v2/Reissue/Reshop for RUH-JED 2027-01-10. 4) POST api/v2/Reissue/Reprice. Repeated with credentialsSelector UAE and EGY, and on a second booking (NCABPV, Business).`,
      Expected: 'Eligibility 200 {"isChangeable": true} and Reshop 200 with offers, as on ne7 on 2026-12-02 (PNR F8FKE2) and in the developer retests of 2026-12-03.',
      Actual: `${ENVP} Every Reissue call for RiyadhAir (Eligibility, Reshop, Reprice; selectors KSA, UAE, EGY; 2 bookings; 2026-12-04 20:05-20:07 UTC) returns 409 {"ErrorCode": "OperationNotSupported", "ErrorMessage": "This action is not currently supported by the selected supplier.", "Context": [{"Name": "OperationNotSupported", "Value": "RiyadhAir does not exists"}]}. The same route for OmanAirV17 reaches request validation (400). Book, Retrieve and Void for RiyadhAir work. Blocks the retest of RXQC-2, 4-8, 11-19, 23-25. Correlation IDs: Eligibility KSA ${elig.correlationId}, Reshop ${rsh.correlationId}, Reprice ${rpr.correlationId}.` },
    body: `Found by the 2026-12-04 retest run (RiyadhAir ne7). The Reissue service answers as if no Riyadh Air reissue implementation is registered in this ne7 deployment. Same message as SeatAfterHold for Riyadh Air (RXQC-26/27), which has no registered post-order seat service. Likely a deployment or registration regression on ne7: the same calls returned 200 on 2026-12-02.\n\nRequest/response (masked; API key, bookingToken, ticket numbers and passenger names removed). Local evidence: \`${EVD}/RXQC-2.masked.json\`, \`${EVD}/RXQC-5.masked.json\`.\n\n\`\`\`json\n${p28}\n\`\`\`` },
  { key: 'NEW-RBD', properties: { ...base, Title: '[Reshop] rbd (fare level) is null on every offer of every endpoint; no fare basis or price-class code is returned', Status: 'Need info', Severity: 'Medium', Type: 'Response field', Step: 'Reshop', Scope: 'In scope', PNR: A.pnr,
      'Steps to reproduce': `${ENVP} [INFERRED] 1) V2 Search RUH-JED 1 ADT. 2) FareConfirm, Book, Retrieve (Q63GCK). 3) Compare passengerFareBreakdown[].segmentDetails[] (and, from the 2026-12-02 run, Reshop / Reprice / Exchange).`,
      Expected: 'segmentDetails carries the booking class (rbd) and ideally the fare basis code or price-class code, so an offer can be identified by fare level (the developer asked QC to compare Reshop and Search by flight + family + fare level on RXQC-7).',
      Actual: `${ENVP} [INFERRED] rbd is null in every segmentDetails of every 200 response in both runs (e.g. Reshop 4690 / Search 2832 on 2026-12-02; Search 1328 on 2026-12-04). No fareBasisCode field exists. The same flight + family appears at several fare levels (RXQC-7 dev comment), and they cannot be told apart. Correlation IDs: Search ${srA.correlationId}, Retrieve ${rtA.correlationId}.` },
    body: `Price-class / flag audit, 2026-12-04. Question for dev: is rbd intentionally not mapped for Riyadh Air (the supplier returns a booking class per FareComponent)? Without it, RXQC-7 cannot be compared by fare level.\n\n\`\`\`json\n${p29}\n\`\`\`` },
  { key: 'NEW-REFUND', properties: { ...base, Title: '[Book flow] refundability flag differs between Book ("NotRefundable") and Search / FareConfirm / Retrieve / Exchange ("UnKnown") for the same fare', Status: 'Need info', Severity: 'Medium', Type: 'Response field', Step: 'Book flow', Scope: 'In scope', PNR: A.pnr,
      'Steps to reproduce': `${ENVP} [INFERRED] 1) V2 Search RUH-JED 1 ADT, Economy Smart. 2) FareConfirm. 3) Book (Q63GCK). 4) Retrieve. Compare selectedOffer.refundability in each response.`,
      Expected: 'One refundability value for the same fare in every step, consistent with the fare rules (Smart: cancellation allowed with a 100% refund at no fee within 24 h of booking, then with a 150 SAR fee until 3 h before departure).',
      Actual: `${ENVP} [INFERRED] Search, FareConfirm and Retrieve return "UnKnown"; Book returns "NotRefundable" (also Hold and BookAfterHold on 2026-12-02); Exchange returns "UnKnown". "NotRefundable" contradicts the cancellation rules returned in priceClasses.rulesAndPenalties. Seen on A1 Q63GCK, F1 NCABPV (Business) and V1 9K9VSA. Correlation IDs: Book ${bkA.correlationId}, Retrieve ${rtA.correlationId}.` },
    body: `Price-class / flag audit, 2026-12-04.\n\n\`\`\`json\n${p30}\n\`\`\`` },
  { key: 'NEW-RULES', properties: { ...base, Title: '[Book flow] Search rulesAndPenalties omit the change / rebooking rules that Retrieve returns for the same fare; Retrieve rules contain "ququ - test"', Status: 'Need info', Severity: 'Low', Type: 'Response field', Step: 'Book flow', Scope: 'In scope', PNR: A.pnr,
      'Steps to reproduce': `${ENVP} [INFERRED] 1) V2 Search RUH-JED 1 ADT, Economy Smart. 2) FareConfirm, Book (Q63GCK). 3) Retrieve. Compare priceClasses[*].rulesAndPenalties of the chosen fare.`,
      Expected: 'The same fare shows the same rules before and after booking, including the change / rebooking penalty the reissue later charges, and no test text.',
      Actual: `${ENVP} [INFERRED] Search/FareConfirm return 2 strings ("Smart bundle for Domestic Economy" + cancellation policy only). Retrieve returns 14 strings, including "Rebooking allowed with a 0% refund at a fee of 100 SAR ..." (Business: 400 SAR) and an entry "ququ - test". The change penalty is not visible at shopping time. Correlation IDs: Search ${srA.correlationId}, Retrieve ${rtA.correlationId}.` },
    body: `Price-class / flag audit, 2026-12-04. "ququ - test" looks like supplier staging data; please confirm whether it comes from the supplier unchanged.\n\n\`\`\`json\n${p31}\n\`\`\`` },
];

// ---------- leak scan ----------
const out = { retest, newRows };
const text = JSON.stringify(out);
const secrets = []; const kf = path.join(os.homedir(), '.ndc', 'ne9.key'); if (fs.existsSync(kf)) secrets.push(['api key', fs.readFileSync(kf, 'utf8').trim()]);
for (const b of Object.values(st.bookings)) { if (b.bookingToken) secrets.push(['bookingToken', b.bookingToken]); if (b.surName) secrets.push(['surname', b.surName]); for (const t of b.tickets || []) if (t.n) secrets.push(['ticket', t.n]); }
const GIVEN = ['Ahmed', 'Omar', 'Khaled', 'Youssef', 'Hassan', 'Tarek', 'Karim', 'Samir', 'Nabil', 'Adam', 'Ali', 'Hamza', 'Ziad', 'Malek', 'Yassin', 'Fares', 'Selim', 'Rami', 'Taha', 'Eyad', 'Nour', 'Badr', 'Jad', 'Amr', 'Fadi', 'Sami', 'Wael', 'Automation'];
const leaks = [...new Set(secrets.filter(([, v]) => v && v.length >= 5 && text.includes(v)).map(([k]) => k))];
if (GIVEN.some(n => new RegExp(`\\b${n}\\b`).test(text))) leaks.push('passenger name');
if (/\b\d{3}-?\d{10}\b/.test(text)) leaks.push('ticket-like number');
if (leaks.length) { console.log('LEAK CHECK FAILED', leaks); process.exit(2); }
fs.writeFileSync(path.join(REP, 'riyadhair_ne7_retest_2026-12-04_notion.json'), JSON.stringify(out, null, 1));
console.log('notion payload OK', retest.length, 'sections,', newRows.length, 'new rows; leak check OK (', secrets.length, 'secrets )');
