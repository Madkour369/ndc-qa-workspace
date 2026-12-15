// Second pass (standalone TCs, 2026-12-14): links the TC failures that reproduce existing GF-BUG-01..17 to those bugs
// (cases[] + tcRepro note) and adds the new defects GF-BUG-18.. to _gf_bugs.json (Notion cards created by notion_cards.mjs).
import fs from 'node:fs'; import path from 'node:path';
const DIR = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_reissue_ne6_2026-12-14';
const BF = path.join(DIR, '_gf_bugs.json'); const B = JSON.parse(fs.readFileSync(BF, 'utf8'));
const tcDir = id => fs.readdirSync(path.join(DIR, 'TC')).find(d => d === id || d.startsWith(id + '_'));
const T = id => `TC/${tcDir(id)}`;
const LINK = {
  'GF-BUG-01': ['79506', '79566', '79568', '79569'], 'GF-BUG-02': ['79560'], 'GF-BUG-03': ['79441', '79444', '79612', '79613', '79629'],
  'GF-BUG-04': ['79532', '79636'], 'GF-BUG-05': ['79499', '79562', '79563', '79577'], 'GF-BUG-06': ['79507'], 'GF-BUG-07': ['79538', '79543'],
  'GF-BUG-09': ['79431', '79432'], 'GF-BUG-10': ['79446'], 'GF-BUG-11': ['79631', '79632'], 'GF-BUG-12': ['79438'], 'GF-BUG-16': ['79469', '79471', '79481', '79623'],
};
for (const [id, tcs] of Object.entries(LINK)) { const b = B.bugs.find(x => x.id === id); if (!b) throw new Error(id); for (const t of tcs) { const c = T(t); if (!b.cases.includes(c)) b.cases.push(c); } b.tcRepro = `Also reproduced by the standalone #66441 test cases on 2026-12-14: ${tcs.map(t => tcDir(t)).join(', ')}.`; }
const NEW = [
  { id: 'GF-BUG-18', severity: 'Medium', endpoint: 'FlightBooking/Retrieve (after Exchange)', title: 'Retrieve after Exchange drops booking data: infant parentPaxRefId and residentCountry become null, baggageDetails null and priceClasses empty',
    cases: [T('79587'), T('79589')],
    repro: '1. Book DXB-BAH D+30 1 ADT + 1 INF, ECONOMY SMART, UAE (PNR OYNLEO, 79587); Retrieve: PAX2 (INF) parentPaxRefId "PAX1", residentCountry "EG".\n2. Reshop D+37 -> Reprice -> Exchange (HTTP 200).\n3. Retrieve again.\n4. Repeat with 1 ADT, exchange to ECONOMY FLEX (PNR OYUZAG, 79589); Retrieve before shows baggageDetails {"35KG,6KG": 35 KG check-in / 6 KG carry-on} and priceClasses ECONOMY SMART.',
    expected: 'The post-exchange Retrieve keeps the passenger data (infant linked to its adult, residentCountry) and shows the baggage allowance and fare family of the new offer.',
    actual: '79587: after Exchange PAX2.parentPaxRefId = null (before "PAX1") and residentCountry = null for both passengers (before "EG"). 79589: after Exchange baggageDetails = null and priceClasses = {} (before: 35 KG / 6 KG and ECONOMY SMART); Reshop and Reprice also return baggageDetails {}.',
    cids: ['79587 Retrieve before 01680df0-4eb2-4acd-ae44-b56beeb701f9', '79587 Exchange b1313685-d922-49d0-aaaf-e640ae519a42', '79587 Retrieve after 7ccef1fc-345e-41c9-8c6a-8334d361df35', '79589 Retrieve before 9fd52cb8-c066-4316-b625-d90be51862c2', '79589 Exchange a753beeb-53de-412a-8de7-c7353a837ff2', '79589 Retrieve after c7f06fe0-ea33-4d3a-a123-dad9ff04ed36'],
    evidence: [`${T('79587')}/06_Retrieve_BeforeReissue_req_res.json`, `${T('79587')}/10_Retrieve_AfterExchange_req_res.json`, `${T('79589')}/06_Retrieve_BeforeReissue_req_res.json`, `${T('79589')}/10_Retrieve_AfterExchange_req_res.json`],
    related: 'GF-BUG-15 (Exchange response priceClasses {} / baggageDetailsRefId ""). PNRs stay active: reissued tickets cannot be voided (GF-BUG-07).' },
  { id: 'GF-BUG-19', severity: 'Low', endpoint: 'Reissue/Reshop', title: 'Reshop date with a time-zone offset searches the previous day: "2027-01-10T00:00:00+04:00" returns 2027-01-09 flights',
    cases: [T('79594')],
    repro: '1. Book DXB-BAH D+20 (PNR OYTLZC).\n2. Reshop searchCriteria date "2027-01-10T23:30:00" -> flights on 2027-01-10 (OK).\n3. Reshop searchCriteria date "2027-01-10T00:00:00+04:00" (Dubai local midnight).',
    expected: 'Offers for the local day 2027-01-10 (the offset is the origin\'s own offset), or a 400 if offsets are not accepted.',
    actual: 'HTTP 200; every offer departs on 2027-01-09 (07:45, 12:50, 19:00, 21:20): the value is converted to UTC (2027-01-09T20:00Z) and the UTC date is searched.',
    cids: ['Reshop time 23:30 39b1ffcb-d05b-43fc-93b7-3f8fab2588d3', 'Reshop +04:00 b14fb470-8420-4c5e-a7d3-b330d071c118'],
    evidence: [`${T('79594')}/06_Reshop_time_2330_req_res.json`, `${T('79594')}/07_Reshop_offset_plus4_req_res.json`] },
  { id: 'GF-BUG-20', severity: 'Medium', endpoint: 'Reissue (request binding)', title: 'Lenient request binding: a numeric supplier is mapped by enum index (supplier 1 -> SabreNdc), supplier is matched case-insensitively and with spaces, and count accepts a string',
    cases: [T('79602'), T('79634'), T('79603')],
    repro: '1. Book DXB-BAH (PNRs OYZMYK, OPGRAC, OONKBX).\n2. Reshop with "supplier": 1 (number).\n3. Eligibility with supplier "gulfair", "GULFAIR" and " GulfAir ".\n4. Reshop with passengers[0].count "1" (string).',
    expected: '400 validation error for a non-string or non-exact supplier value (never routed to another supplier), and 400 for a string count.',
    actual: 'supplier 1 -> 409 OperationNotSupported "SabreNdc does not exists" (the number was bound to another supplier\'s enum value); "gulfair", "GULFAIR" and " GulfAir " -> 200 {"isChangeable":true}; count "1" -> 200 with offers (decimal and overflow counts are rejected with 400).',
    cids: ['Reshop supplier=1 44a7a3e0-a956-49b8-8eac-72d9852db0be', 'Eligibility "gulfair" 126f4a85-efd5-48b3-8e12-987331ddc318', 'Eligibility "GULFAIR" 27d34004-d57b-4517-a3ca-274b87e138b8', 'Eligibility " GulfAir " 5785ef61-409d-45df-8de7-c453f7cca66b', 'Reshop count "1" 5622d99e-21ed-4b29-9967-d0ce441d449c'],
    evidence: [`${T('79602')}/06_Reshop_VAL-17_req_res.json`, `${T('79634')}/06_Eligibility_supplier_gulfair_req_res.json`, `${T('79634')}/07_Eligibility_supplier_GULFAIR_req_res.json`, `${T('79634')}/08_Eligibility_supplier_GulfAir_req_res.json`, `${T('79603')}/06_Reshop_count_string_req_res.json`] },
  { id: 'GF-BUG-21', severity: 'Medium', endpoint: 'FlightBooking/Void', title: 'Void ignores voidTickets: Void of booking A with booking B\'s ticket number returns 200 and voids A\'s own ticket',
    cases: [T('79635')],
    repro: '1. Book A (SLOGHC, ticket 722137052715) and B (OYOHCL, ticket 722137052716), DXB-BAH, UAE.\n2. Void with A\'s pnr/bookingToken and voidTickets [{ticketNumber "722137052716" (B\'s)}].\n3. Retrieve B.',
    expected: '400/409: the ticket number does not belong to booking A; nothing voided.',
    actual: 'HTTP 200 {"voided":true,"voidedTickets":[{"ticketNumber":"722137052715","ticketStatus":"Voided"}]}: A\'s own ticket was voided although the request named B\'s ticket. B stays Booked (722137052716), so there is no cross-booking void, but the ticket list in the request is ignored.',
    cids: ['Void A with B tickets 71623f2b-da69-4e56-9fbb-e6678caa45fb', 'B Retrieve after 18c79c70-1258-4d46-a943-8247613b0898'],
    evidence: [`${T('79635')}/12_Void_A_with_B_tickets_req_res.json`, `${T('79635')}/13_B_Retrieve_After_req_res.json`],
    related: 'Booking-flow endpoint; found by #66441 TC-REISSUE-SEC-02 (ADO 79635).' },
  { id: 'GF-BUG-22', severity: 'Medium', endpoint: 'Reissue/Reshop', title: 'Reshop ignores passengers[].paxIds: ids that are not in the booking (ZZ99, PAX3, QQ77) return 200 with offers',
    cases: [T('79638'), T('79639')],
    repro: '1. Book DXB-BAH 2 ADT (OYSZXS; Retrieve passenger ids PAX1, PAX2).\n2. Reshop with passengers [{ADT, count 1, paxIds ["ZZ99"]}].\n3. Book again 2 ADT (SMIDDB); Reshop with paxIds ["PAX3"], then ["QQ77"].',
    expected: '400/409 for a paxId that is not a passenger of the order (the same error for a plausible and an impossible id), or a 409 OperationNotSupported if Gulf Air does not support passenger selection.',
    actual: 'All three return HTTP 200 with 20 offers priced as a whole-booking change (no error). The selection is silently ignored, so a client that asks to reissue one passenger gets offers for the whole PNR.',
    cids: ['Reshop ZZ99 175fea0c-0a07-4481-a63a-e40bdf01063b', 'Reshop PAX3 b2e95e21-a9fe-4c8f-a4bd-21c357c77e8e', 'Reshop QQ77 7858cb81-235a-4ac8-bb78-9812729fe4d8'],
    evidence: [`${T('79638')}/06_Reshop_WrongPaxId_req_res.json`, `${T('79639')}/06_Reshop_PaxId_PAX3_req_res.json`, `${T('79639')}/07_Reshop_PaxId_QQ77_req_res.json`],
    related: 'The passenger-split ADO cases (paxIds) are on hold (PENDING) and were not run.' },
  { id: 'GF-BUG-23', severity: 'Medium', endpoint: 'Reissue/Reshop', title: 'Passenger age is not re-checked for the new date: an infant who is 2 (and a child who is 12) on the new travel date is still priced as INF (CHD)',
    cases: [T('TC-RI-SEARCH-BND-03'), T('TC-RI-SEARCH-BND-04')],
    repro: '1. Book DXB-BAH 2027-01-13: 1 ADT + 1 INF born 2025-01-16 (OXXXWE; the infant turns 2 on 2027-01-16).\n2. Reshop to 2027-01-20 with passengers ADT 1, INF 1.\n3. Repeat with 1 ADT + 1 CHD born 2015-01-16 (OYNWHG; turns 12 on 2027-01-16).',
    expected: 'Reshop rejects the change (the passenger type no longer matches the age on the new date) or prices the passenger as CHD / ADT.',
    actual: 'HTTP 200; offers priced with passenger types ADT, INF (and ADT, CHD for the 12-year-old). The control case (birthdays the day after the new date) is correctly priced ADT/CHD/INF.',
    cids: ['BND-03 Reshop 51c32929-eb51-40e2-8e2c-062089e5528a', 'BND-04 Reshop 445de579-8eca-46f2-9321-af617475161c'],
    evidence: [`${T('TC-RI-SEARCH-BND-03')}/06_Reshop_req_res.json`, `${T('TC-RI-SEARCH-BND-04')}/06_Reshop_req_res.json`] },
  { id: 'GF-BUG-24', severity: 'Low', endpoint: 'Reissue/Reshop', title: '[Needs PO/supplier confirmation] Reshop of a Business booking returns only Business offers (no Economy downgrade), while an Economy booking gets Business upgrade offers',
    cases: [T('79510'), T('FLOW-V2-RI-PW-13'), T('FLOW-V2-RI-PW-15'), T('FLOW-V2-RI-PW-16')],
    repro: '1. Book DXB-BAH D+30 BUSINESS FALCON GOLD SMART, UAE (OYIYTH).\n2. Reshop D+37 with no cabin filter (searchCriteria origin/destination/date only).',
    expected: 'Economy offers are returned so the booking can be downgraded (TC-RESHOP-BIZ-03), or a documented rule that Gulf Air does not allow cabin downgrade on reissue.',
    actual: 'HTTP 200 with 10 offers, all BUSINESS (0 Economy). Reshop of an Economy booking returns both Economy and Business offers (79413 PASS). Also blocks FLOW-V2-RI-PW-13/15/16 (Business -> Economy).',
    cids: ['79510 Reshop ae5fb33f-351b-43a8-9600-79c7be23ea73', 'PW-13 Reshop 0fd8e7be-11c8-48c3-b3cd-d44b934658bf', 'PW-15 Reshop 96d304c8-0c4d-4d88-81c2-a5bf340636ef', 'PW-16 Reshop 42a214c1-10a9-456d-880f-689c6233e31a'],
    evidence: [`${T('79510')}/06_Reshop_req_res.json`, `${T('FLOW-V2-RI-PW-13')}/08_Reshop_req_res.json`],
    related: 'First pass GF-POS-07 was BLOCKED for the same reason.' },
  { id: 'GF-BUG-25', severity: 'Low', endpoint: 'Reissue/Reshop', title: 'No request-size limit: a 5 MB Reshop body is accepted and processed (HTTP 200 after 16.8 s)',
    cases: [T('79616')],
    repro: '1. Book DXB-BAH (OPZXJU).\n2. Reshop with a valid body plus a 5 MB string field.',
    expected: '413/400 rejected quickly (a documented maximum request size).',
    actual: 'HTTP 200 with offers after 16 827 ms. (A 5000-entry searchCriteria is rejected with 409 BUSINESS_CONFLICT.)',
    cids: ['Reshop 5 MB 2d47c83f-38a2-4f07-8a2f-120ea3e82bfb'], evidence: [`${T('79616')}/06_Reshop_5MB_body_req_res.json`] },
];
for (const n of NEW) { const i = B.bugs.findIndex(x => x.id === n.id); if (i >= 0) B.bugs[i] = { ...B.bugs[i], ...n }; else B.bugs.push(n); }
B.secondPass = { at: new Date().toISOString(), linked: LINK, newBugs: NEW.map(n => n.id) };
fs.writeFileSync(BF, JSON.stringify(B, null, 1));
console.log('bugs', B.bugs.length, 'new', NEW.map(n => n.id).join(','));
