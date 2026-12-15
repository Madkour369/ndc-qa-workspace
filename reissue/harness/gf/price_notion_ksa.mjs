// Gulf Air KSA price / tax-difference audit (ne6, 2026-12-15): creates Notion cards GF-BUG-26..30 in Issue Tracking for
// Ahmed Aboraya (Status Open) and adds reproduction comments on GF-BUG-02 / 05 / 07 (statuses unchanged). Duplicate check first.
// usage: node price_notion_ksa.mjs [dry]   -> retests/gulfair_price_audit_ksa_2026-12-15/_notion_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DRY = process.argv[2] === 'dry';
const ROOT = 'C:/Users/Sheen/Desktop/Availability/retests/gulfair_price_audit_ksa_2026-12-15';
const DB = '42f64d547cab801e8ff7c4b3aa8de0fd'; const AHMED = '42fd872b-594c-81c8-a985-0002188aaa2f';
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, j: await r.json() }; };
const ENV = 'Environment: ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/) · Supplier GulfAir · credentialsSelector KSA (SAR) only · API v2 · Found 2026-12-15 by the QC Gulf Air KSA price/tax-difference audit.';
const T01 = 'retests/gulfair_price_audit_ksa_2026-12-15/tax_live/T01_2ADT1CHD1INF_DXB-BAH_Upgrade_Exchange/';
const B01 = 'retests/gulfair_price_audit_ksa_2026-12-15/live/B01_2ADT1CHD1INF_DXB-BAH_RT_BookChain/';
const K = 'retests/gulfair_retest_ne6_ksa_2026-12-15/';
const T01_CIDS = ['ROVJSQ (2 ADT + 1 CHD + 1 INF, DXB-BAH GF501 2027-01-14 Economy -> GF505 2027-01-21 Business):',
  '01 Search 76779192-1bc3-41d1-b514-93b146970c7b', '02 FareConfirm 32fb9fc9-4242-4dd6-b248-a281782a74a4', '03 AddPassengerDetails d2e0814b-a658-426c-8010-acac8405fe9c',
  '04 Book c9ebebf3-4418-4a04-acd8-d6ffc1af18d9', '05 Retrieve_BeforeReissue f518f5cf-7a42-4307-adae-af73f1639c87', '06 Reshop 65dda102-a6c0-4c1f-b323-c4cd5886f93c',
  '07 Reprice c2e68498-43d0-4fa4-bdfe-ece733ca421e', '08 Exchange 582a2994-5812-4bde-aa63-2f933130e2ee', '09 Retrieve_AfterExchange 37dcb26e-607f-4f6f-a784-7581355c4b43',
  '10 Search_NewDate_Reference 022f87d9-0c3a-414d-afce-70aad5e6c7ef', '12 Void (409) ffbc6190-47e2-41fb-9186-85938e468687'];
const B01_CIDS = ['RZFYGT (2 ADT + 1 CHD + 1 INF, DXB-BAH round trip, voided):', '01 Search 571e9b1f-89a0-4ba1-9a4c-81aadaf5634b', '02 FareConfirm 3adfc3bf-a473-4edd-9633-49f7d315bf85',
  '03 AddPassengerDetails 3c8876f9-1c9e-475e-973d-ca657b43f267', '04 Book 126775a8-21a4-4c2a-be4d-5a406af3e8ea', '05 Retrieve e07e65da-dbdb-414c-984f-7d672c148e26',
  '06 Reshop 2c2cf89f-a6c8-4fac-b44b-39257c2b4f50', '07 Reprice 61cec142-46e0-4616-8183-47fa1069d4db', '08 Void 252218cd-a4a9-4d4a-bcb2-6e69190709a3'];
const NEW = [
  { id: 'GF-BUG-26', priority: 'High', endpoint: 'Reissue/Reshop', match: /divides each passenger'?s amount|splits each passenger'?s amount/i,
    title: "Multi-passenger bookings: Reshop divides each passenger's amount by the number of passengers of that type, so modifyPrice under-reports the amount due (5860 SAR quoted, 8907 SAR charged by Exchange)",
    steps: ['Book DXB-BAH D+30 Economy for 2 ADT + 1 CHD + 1 INF, credentialsSelector KSA (PNR ROVJSQ). Retrieve: ADT 914 (542 + 372) each, CHD 812, INF 90; total 2730 SAR.',
      'Reshop DXB-BAH D+37 with all passengers [{ADT,2},{CHD,1},{INF,1}]; take the first BUSINESS offer.', 'Reprice that offer, Exchange, Retrieve the booking.',
      'Compare the Reshop offer (passengerFareBreakdown, modifyPrice) with Reprice / Exchange and with the real new fare in the post-exchange Retrieve (ADT 3792, CHD 3210, INF 336; total 11130).'],
    expected: 'Reshop reports the same per-passenger amounts and the same amount due as Reprice/Exchange: per ADT 3047 (difference 2878 + penalty 169), CHD 2567, INF 246; modifyPrice totalPayable 8907, totalPayableWithoutPenalty 8400, baseDifference 7344, taxDifference 1056 (YQ 231 -> 583 for each ADT and the CHD), penalty 507. priceDetails equals the sum of passengerFareBreakdown.',
    actual: 'Reshop (65dda102) halves every ADT amount: passengerFareBreakdown ADT 1523.5 / 1523.5 (base 1347.5, tax 176), CHD 2567, INF 246; modifyPrice passengerFareBreakdown ADT x2 paxTotalAmount 1523.5, penalty 84.5. modifyPrice totalPayable 5860, totalPayableWithoutPenalty 5522, baseDifference 4818, taxDifference 704, penalty 338. Reprice (c2e68498) and Exchange (582a2994) then charge totalPayable 8907 (ADT 3047 each, penalty 169 each). priceDetails.totalAmount 8907 does not equal the sum of passengerFareBreakdown (5860). Same on RZFYGT (Reshop 2c2cf89f offers[0]: ADT 84.5 x2 + CHD 169 = 338, Reprice 61cec142 = 507) and on 2-ADT bookings (79645_TC-RESHOP-NEG-05, Reshop 52271608: ADT 72 + 72 = 144, priceDetails 288, while 1-ADT bookings show a 144 difference per adult). 190 Reshop offers in the KSA evidence have priceDetails != sum of passengerFareBreakdown, all on bookings with 2+ passengers of one type; on 1-passenger-per-type bookings Reshop and Reprice agree. The customer is quoted 3047 SAR less than what the Exchange charges.',
    cids: [...T01_CIDS, '', ...B01_CIDS, '', '79645_TC-RESHOP-NEG-05 Reshop 52271608-ac14-47fd-a40a-36101a5f0614'],
    evidence: [T01, B01, K + 'TC/79645_TC-RESHOP-NEG-05/06_Reshop_ADT1_req_res.json', 'retests/gulfair_price_audit_ksa_2026-12-15/tax_diff_live/TAX_DIFF.md'] },
  { id: 'GF-BUG-27', priority: 'Medium', endpoint: 'Reissue/Reprice', match: /Reprice selectedOffer\.priceDetails splits base/i,
    title: 'Reprice selectedOffer.priceDetails splits base and tax differently from Exchange and Retrieve for the same new fare (tax 386 vs 372 per adult; 2410 vs 2210 on a 4-passenger upgrade)',
    steps: ['Book a Gulf Air booking with selector KSA; Reshop; Reprice one offer; Exchange with that Reprice; Retrieve.', 'Compare Reprice selectedOffer.priceDetails with Exchange selectedOffer.priceDetails and the post-exchange Retrieve.'],
    expected: 'Reprice returns the same new-fare base and tax that Exchange and Retrieve then show (and that V2 Search shows for the same flight).',
    actual: 'Same total, but Reprice moves money from base to tax in 11/11 exchanged chains: 966 = 580 + 386 at Reprice vs 594 + 372 at Exchange/Retrieve (GF-POS-01 Reprice 947b9ef7 / Exchange ed80a35c); 1110 = 720 + 390 vs 738 + 372 (GF-COM-01 Reprice ce05144a / Exchange 40553106); 3793 = 3000 + 793 vs 3069 + 724 (GF-POS-06 Reprice 14c29dd1 / Exchange 2d3aab76); 11130 = 8720 + 2410 vs 8920 + 2210 (ROVJSQ Reprice c2e68498 / Exchange 582a2994; V2 Search for the same flight 022f87d9: 8919 + 2210). Reprice taxesAndFees is [] so the extra tax cannot be traced to a code.',
    cids: ['GF-POS-01 Reprice 947b9ef7-b22e-4cc0-92ed-07c5d93af96f · Exchange ed80a35c-73d3-45f3-9d97-a02bba68eb4e · Retrieve after c43803d0-55d3-49ce-a9e7-138035edba90',
      'GF-COM-01 Reprice ce05144a-e995-4f54-afb0-6d549e204054 · Exchange 40553106-4831-4c30-9153-2c2ab0251330 · Retrieve after a4acecf5-a4d4-493e-a829-7663c8352f50',
      'GF-POS-06 Reprice 14c29dd1-738d-4e73-9e70-1d44e29acb1f · Exchange 2d3aab76-6716-4962-9f3f-76426c2a08f4 · Retrieve after a33a9ce5-39d7-4298-90b8-bddc0fb4a162', '', ...T01_CIDS],
    evidence: [K + 'GF-POS-01/', K + 'GF-COM-01/', K + 'GF-POS-06/', T01, 'retests/gulfair_price_audit_ksa_2026-12-15/tax_diff/TAX_DIFF.md'] },
  { id: 'GF-BUG-28', priority: 'Medium', endpoint: 'Reissue/Reprice', match: /Reprice selectedOffer\.passengerFareBreakdown/i,
    title: 'Reprice selectedOffer.passengerFareBreakdown holds the amount due per passenger (or zeros) while priceDetails holds the full new fare: the breakdown never adds up to priceDetails',
    steps: ['Reissue a KSA booking: Reshop -> Reprice.', 'Sum selectedOffer.passengerFareBreakdown[].paxTotalAmount / paxBaseAmount / paxTotalTaxAmount and compare with selectedOffer.priceDetails.'],
    expected: 'priceDetails and passengerFareBreakdown describe the same thing (as in Search, FareConfirm, Book, Retrieve and Exchange, where they always add up): either both the new fare or both the amount due, with per-passenger tax.',
    actual: '19/19 Reprice responses: priceDetails is the full new fare, passengerFareBreakdown is the amount due with tax 0. ROVJSQ (c2e68498): priceDetails 11130 (8720 + 2410), breakdown ADT 3047 / 3047 / CHD 2567 / INF 246 (= 8907, all tax 0). GF-COM-01 (06cd64bb): priceDetails 966 (580 + 386), breakdown ADT 0 / 0 / 0. RZFYGT (61cec142): priceDetails 4493, breakdown 169 / 169 / 169 / 0.',
    cids: ['GF-COM-01 Reprice 06cd64bb-687a-43b8-aae7-5073edad6c17', 'ROVJSQ Reprice c2e68498-43d0-4fa4-bdfe-ece733ca421e', 'RZFYGT Reprice 61cec142-46e0-4616-8183-47fa1069d4db', '', ...T01_CIDS],
    evidence: [K + 'GF-COM-01/09_Reprice_1_offer0_req_res.json', T01 + '07_Reprice_req_res.json', B01 + '07_Reprice_req_res.json', 'retests/gulfair_price_audit_ksa_2026-12-15/PRICE_AUDIT.md'] },
  { id: 'GF-BUG-29', priority: 'Medium', endpoint: 'Reissue/Reshop, Reprice, Exchange', match: /taxesAndFees \[\] in priceDetails, passengerFareBreakdown and modifyPrice/i,
    title: 'Tax breakdown missing in the reissue flow: taxesAndFees [] in priceDetails, passengerFareBreakdown and modifyPrice while the tax amount is > 0 (the YQ change of +352 per passenger is never itemised)',
    steps: ['Reissue a KSA booking to a fare with a different YQ (Economy -> Business upgrade): Reshop -> Reprice -> Exchange.', 'Read taxesAndFees in Reshop offers[].priceDetails / passengerFareBreakdown / modifyPrice, Reprice selectedOffer.priceDetails / modifyPrice and Exchange modifyPrice.'],
    expected: 'taxesAndFees lists the tax codes that make up totalTaxAmount / paxTotalTaxAmount / taxDifference (as Search, FareConfirm, Book, Retrieve and the Exchange priceDetails do), e.g. modifyPrice YQ +1056 (352 x 2 ADT + 352 CHD) for ROVJSQ.',
    actual: 'taxesAndFees is [] wherever tax > 0 in: Reshop priceDetails (490 offers), Reshop passengerFareBreakdown (618 entries), Reshop modifyPrice (490), Reprice priceDetails (19/19, e.g. ROVJSQ tax 2410, GF-COM-01 tax 386) and the modifyPrice of every Reprice / Exchange. Example GF-BIZ-01 Reshop 86ed12a4 offers[6]: priceDetails totalTaxAmount 352, modifyPrice taxDifference 352, every taxesAndFees []. The only YQ change (231 -> 583 per ADT/CHD) is visible only by comparing Retrieve before and after the Exchange.',
    cids: ['GF-BIZ-01 Reshop 86ed12a4-2eb7-4ef7-9570-e2aa4358ef8b', 'GF-COM-01 Reprice 06cd64bb-687a-43b8-aae7-5073edad6c17', '', ...T01_CIDS],
    evidence: [K + 'GF-BIZ-01/07_LIGHT_Reshop_req_res.json', T01, 'retests/gulfair_price_audit_ksa_2026-12-15/PRICE_AUDIT.md'] },
  { id: 'GF-BUG-30', priority: 'Low', endpoint: 'FlightBooking/Book, Retrieve; Reissue/Exchange', match: /Tax codes change between/i,
    title: 'Tax codes change between Search/FareConfirm and Book/Retrieve/Exchange for the same amounts (YQF -> YQ, AE4 -> AE, F62 -> F6, ZR + ZR2 -> ZR)',
    steps: ['Search and FareConfirm a Gulf Air offer with selector KSA, AddPassengerDetails, Book, Retrieve.', 'Compare selectedOffer.priceDetails.taxesAndFees codes of FareConfirm with Book / Retrieve.'],
    expected: 'The same tax is reported with the same code through the whole flow (the PO decides which coding is the contract), so a client can match taxes between shopping and order.',
    actual: 'Amounts are equal but the codes differ in 48/48 FareConfirm -> Book and FareConfirm -> Retrieve chains. RZFYGT: FareConfirm (3adfc3bf) YQF 1462, AE4 231, TP 18, ZR 18, ZR2 18, F62 156, BH 360, HM 20; Book (126775a8) YQ 1462, AE 231, TP 18, ZR 36, F6 156, BH 360, HM 20 (total tax 2283 in both). Search and FareConfirm agree with each other (63/63); Exchange and the post-exchange Retrieve use the Book coding.',
    cids: B01_CIDS, evidence: [B01, 'retests/gulfair_price_audit_ksa_2026-12-15/PRICE_AUDIT.md'] },
];
const EXISTING = [
  { rx: /^\[GF-BUG-02\]/, text: 'KSA (SAR) tax-difference check, 10 retest chains + 1 live upgrade: Reshop now returns a tax difference (GF-POS-06 1 ADT: taxDifference 352; ROVJSQ 2 ADT + CHD + INF: 704, which is itself understated, see GF-BUG-26), but Reprice and Exchange still return taxDifference 0 with the whole fare difference in baseDifference. ROVJSQ upgrade: original 2730 (1576 + 1154) -> new 11130 (8920 + 2210), real differences base +7344 / tax +1056 (YQ 231 -> 583 for each ADT and the CHD); Reprice c2e68498 and Exchange 582a2994 return baseDifference 8400, taxDifference 0 (modifyPrice passengerFareBreakdown ADT base 2878 / tax 0 instead of 2526 / 352). GF-POS-06: Reprice 14c29dd1 and Exchange 2d3aab76 return baseDifference 2827, taxDifference 0 (real 2475 / 352). Note: the Exchange endpoint has the same defect, but this card\'s title lists only Reshop and Reprice. Evidence: ' + T01 + ', ' + K + 'GF-POS-06/, retests/gulfair_price_audit_ksa_2026-12-15/tax_diff*/TAX_DIFF.md.' },
  { rx: /^\[GF-BUG-05\]/, text: 'Still reproduces with selector KSA on a 2 ADT + 1 CHD + 1 INF upgrade (ROVJSQ): Reshop 65dda102 offers[].priceDetails.totalAmount 8907 (= the amount due charged by Exchange), while the new itinerary costs 11130 (Exchange 582a2994 and Retrieve 37dcb26e; V2 Search 022f87d9 shows 11129 for the same flight). Evidence: ' + T01 },
  { rx: /^\[GF-BUG-07\]/, text: 'Reproduced with selector KSA: after the Exchange of ROVJSQ (582a2994), Void of the 4 reissued tickets 722137054400 / 722137054521 / 722137054522 / 722137054601 returned 409 NDC-INT-UNC-Z9999 "Unknown: Error description not available" (cid ffbc6190-47e2-41fb-9186-85938e468687); Retrieve 89080e54 says voidCapability VoidNotAllowed. ROVJSQ stays active and needs manual cancellation. Evidence: ' + T01 },
];
const rt = (s) => { const out = []; s = String(s); for (let i = 0; i < s.length; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return out; };
const blk = (type, s) => ({ object: 'block', type, [type]: { rich_text: rt(s) } });
const code = (s) => ({ object: 'block', type: 'code', code: { language: 'plain text', rich_text: rt(s) } });
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let cur, rows = []; do { const r = await api('POST', `databases/${DB}/query`, { page_size: 100, start_cursor: cur }); if (r.status !== 200) throw new Error('query ' + r.status); rows.push(...r.j.results); cur = r.j.has_more ? r.j.next_cursor : undefined; } while (cur);
const cards = rows.map(p => ({ id: p.id, url: p.url, t: p.properties.Issue.title.map(x => x.plain_text).join(''), status: p.properties.Status?.status?.name }));
const out = [];
for (const b of NEW) {
  const title = `[${b.id}][GulfAir][Reissue][${b.endpoint}] – ${b.title}`;
  const dup = cards.find(c => c.t.startsWith(`[${b.id}]`) || norm(c.t) === norm(title) || (b.match.test(c.t) && /gulf/i.test(c.t)));
  const children = [blk('paragraph', `Priority: ${b.priority} · ${ENV}`), blk('heading_3', 'Steps to reproduce'), ...b.steps.map(s => blk('numbered_list_item', s)),
    blk('heading_3', 'Expected'), blk('paragraph', b.expected), blk('heading_3', 'Actual'), blk('paragraph', b.actual),
    blk('heading_3', 'Correlation IDs'), code(b.cids.join('\n')),
    blk('heading_3', 'Evidence (local; raw staging payloads, credentials redacted)'), ...b.evidence.map(e => blk('bulleted_list_item', e))];
  const rec = { id: b.id, title, priority: b.priority };
  if (dup) { rec.action = 'duplicate: not created'; rec.existing = dup.url; out.push(rec); console.log(b.id, 'DUPLICATE of', dup.t.slice(0, 80)); continue; }
  if (DRY) { rec.action = 'dry'; rec.blocks = children.length; rec.len = JSON.stringify(children).length; out.push(rec); console.log(b.id, 'DRY', title.slice(0, 110), '| blocks', children.length); continue; }
  const r = await api('POST', 'pages', { parent: { database_id: DB }, properties: { Issue: { title: rt(title) }, Status: { status: { name: 'Open' } }, Priority: { select: { name: b.priority } }, '': { people: [{ id: AHMED }] } }, children });
  rec.status = r.status; if (r.status === 200) { rec.action = 'created'; rec.url = r.j.url; rec.pageId = r.j.id; } else rec.error = `${r.j.code}: ${r.j.message}`.slice(0, 300);
  out.push(rec); console.log(b.id, rec.action || 'FAILED', rec.url || rec.error);
}
for (const e of EXISTING) {
  const c = cards.find(x => e.rx.test(x.t) && /gulf/i.test(x.t));
  const body = `QC Gulf Air price/tax-difference audit 2026-12-15 on ne6, credentialsSelector KSA only: ${e.text} Status not changed${c ? ` (${c.status})` : ''}.`;
  const rec = { existing: c?.t?.slice(0, 120) ?? `NOT FOUND (${e.rx})`, url: c?.url, len: body.length };
  if (!c) { out.push(rec); console.log('existing card not found', e.rx); continue; }
  if (DRY) { rec.action = 'dry comment'; out.push(rec); console.log('comment DRY ->', c.t.slice(0, 80), '|', c.status, '| len', body.length); continue; }
  const r = await api('POST', 'comments', { parent: { page_id: c.id }, rich_text: rt(body) }); rec.status = r.status; rec.action = r.status === 200 ? 'comment added' : `comment failed ${r.j.message}`;
  out.push(rec); console.log('comment', r.status, '->', c.t.slice(0, 80));
}
fs.writeFileSync(DRY ? path.join(process.env.TEMP, 'gf_price_notion_dry.json') : path.join(ROOT, '_notion_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
