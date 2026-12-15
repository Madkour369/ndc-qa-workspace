// EgyptAir Split on ne-5 (2026-12-15): creates one Notion card per NEW defect in Issue Tracking (42f64d547cab801e8ff7c4b3aa8de0fd),
// assigned to Ahmed Aboraya, Status Open; findings that already have a card get a reproduction comment instead (no duplicates).
// Correlation IDs are read from the case evidence (<root>/<case>/_result.json). Statuses of existing cards are not changed.
// usage: node split_notion.mjs [dry] [root]   -> <root>/_notion_result.json (dry: $TEMP/ms_split_notion_dry.json)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DRY = process.argv[2] === 'dry';
const ROOT = path.resolve(process.argv[3] || 'C:/Users/Sheen/Desktop/Availability/retests/egyptair_split_ne5_2026-12-15');
const DB = '42f64d547cab801e8ff7c4b3aa8de0fd'; const AHMED = '42fd872b-594c-81c8-a985-0002188aaa2f';
const HOST = 'https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/';
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, j: await r.json() }; };
const R = (c) => JSON.parse(fs.readFileSync(path.join(ROOT, c, '_result.json'), 'utf8'));
// "case: step HTTP cid" for the steps matching rx
const cids = (c, rx) => R(c).rows.filter(r => rx.test(r.step)).map(r => `${c} · ${r.step} · HTTP ${r.status} · ${r.cid} · ${r.at}`);
const pnrOf = (c) => R(c).pnrs.map(p => p.pnr).join(', ');
const ENV = `Environment: ne-5 Container App (${HOST}) · Supplier EgyptAir (MS) · credentialsSelector EGY · API v2 · Found 2026-12-15 by the EgyptAir Split QA run (CSV test cases retests/egyptair_split_ne5_2026-12-15/egyptair_split_test_cases.csv; ADO #66441 split test cases).`;
const NEW = [
  { key: 'SPLIT-01', priority: 'High', title: '[EgyptAir][Split][Reshop / Reprice / Exchange] – A partial paxIds selection is ignored: the whole booking is priced and reissued (unselected passengers get new tickets and are charged the penalty)',
    match: /partial paxids selection is ignored/i,
    steps: ['Book CAI-DXB D+30, 2 ADT, selector EGY (PNR ' + pnrOf('MS-SPL-POS-06') + '). Retrieve: isSplitPnrSupported = false, tickets PAX2 772453758667 / PAX3 772453758668. Eligibility: {"isChangeable":true}.',
      'Reshop D+37 with passengers [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX3"]}].', 'Reprice offers[0].', 'Exchange.', 'Retrieve the PNR.'],
    expected: 'The booking advertises no split support (isSplitPnrSupported = false), so a partial selection must be rejected with 409 and nothing priced or exchanged (ADO TC 79699). On ne4 (2026-12-08) EgyptAir returned exactly that: 409 BUSINESS_CONFLICT "The passengers must equal the booked passengers (type and count). All passengers change together." If split were supported, only PAX3 would be priced and moved to a new PNR (79657, 79683, 79686, 79688, 79689).',
    actual: 'Reshop 200 with 16 offers, each priced for ADT+ADT (both passengers). Reprice 200: selectedOffer and modifyPrice cover both adults, penalty 3000 EGP (= the whole-booking penalty), totalPayable 3026 EGP. Exchange 200 on the same PNR (no new PNR, no originalPnr): BOTH passengers were reissued, PAX2 (not selected) 772453758667 -> 772453758675 and PAX3 772453758668 -> 772453758676. The booking is now VoidNotAllowed. Same on every partial selection: 1 of 3 adults priced ADT+ADT+ADT (penalty 4500), 2 of 3 priced 3, adult+infant priced ADT+ADT+INF, adult+child priced ADT+ADT+CHD, 1 of 9 adults priced 9 (MS-SPL-POS-01..05, POS-08, BND-02). Split penalty = whole-booking penalty (3000 vs 3000).',
    cases: [['MS-SPL-POS-06', /Reshop_Split|Reprice_Split|Exchange_Split|Retrieve_ParentPNR|Exchange_Repeat/], ['MS-SPL-POS-01', /Reshop/], ['MS-SPL-POS-02', /Reshop|Reprice/], ['MS-SPL-POS-04', /Reshop|Reprice/], ['MS-SPL-POS-08', /Reprice/], ['MS-SPL-BND-02', /Reshop/]] },
  { key: 'SPLIT-02', priority: 'Medium', title: '[EgyptAir][Split][Reshop] – The passengers block is no longer checked against the booking: fewer passengers, wrong types, a child alone, an adult without its infant or an infant with another adult are accepted (200, whole booking priced)',
    match: /passengers block is no longer checked/i,
    steps: ['Book CAI-DXB D+30 (2 ADT; 2 ADT + 1 CHD; 2 ADT + 1 INF), selector EGY; Retrieve.', 'Reshop D+37 with each passengers block below (one request each, same booking):',
      '[{"ADT",count 1}] without paxIds on a 2-ADT booking (79660)', '[{"CHD",1,[an ADT id]}] (79664)', '[{"ADT",1,["PAX3"]},{"CHD",1,["PAX3"]}] (79667)', '[{"CHD",1,[the child]}] (79679)',
      '[{"ADT",1,[the infant\'s adult]}] (79676)', '[{"ADT",1,[the other adult]},{"INF",1,[the infant]}] (79677)', '[{"ADT",1,"paxIds":"PAX3"}] (string, not an array) (79670)', '[{"ADT",2,["PAX3"]}] and [{"ADT",1,["PAX2","PAX3"]}] (count vs paxIds, 79662)'],
    expected: '409 BUSINESS_CONFLICT for passengers that do not match the booking (as ne4 returned on 2026-12-08: "The passengers must equal the booked passengers (type and count)"), 409 for invalid pairings (child alone, infant separated from its adult or with another adult), 400 for a non-array paxIds.',
    actual: 'Every request returns 200 with 16 offers priced for the whole booking (ADT+ADT, ADT+ADT+CHD or ADT+ADT+INF). Only an infant selected alone is rejected (400). The passengers block is effectively ignored; combined with SPLIT-01 any of these requests can be repriced and exchanged for the whole booking.',
    cases: [['MS-SPL-NEG-22', /Reshop_/], ['MS-SPL-NEG-05', /Reshop_/], ['MS-SPL-NEG-25', /Reshop_/], ['MS-SPL-NEG-11', /Reshop_/], ['MS-SPL-NEG-10', /Reshop_/], ['MS-SPL-NEG-24', /Reshop_/], ['MS-SPL-NEG-23', /Reshop_/], ['MS-SPL-NEG-04', /Reshop_/]] },
  { key: 'SPLIT-03', priority: 'Low', title: '[EgyptAir][Split][Eligibility] – Eligibility no longer returns isSplitSupported (only isChangeable); ne4 returned isSplitSupported = false',
    match: /eligibility no longer returns issplitsupported/i,
    steps: ['Book CAI-DXB D+30, 2 ADT, selector EGY; Retrieve (isSplitPnrSupported = false).', 'Eligibility with pnr/gdsPNR/bookingToken.'],
    expected: 'Eligibility 200 with isChangeable and a boolean isSplitSupported equal to Retrieve.isSplitPnrSupported (ADO TC 79655 / 79656). On ne4 (2026-12-08) EgyptAir returned {"isChangeable":true,"isSplitSupported":false}.',
    actual: 'Eligibility 200 with body {"isChangeable":true}: isSplitSupported is missing, so a client cannot tell from Eligibility whether a split is possible (and SPLIT-01 then silently reissues everyone).',
    cases: [['MS-SPL-CAP-03', /Eligibility|^Retrieve$/]] },
  { key: 'SPLIT-04', priority: 'High', title: '[EgyptAir][Void] – Void of a multi-passenger booking returns 409 "ITEM NOT VOIDED" but voids every ticket except one; the last ticket stays live and the booking becomes VoidNotAllowed',
    match: /item not voided/i,
    steps: ['Book CAI-DXB D+30 with 2 ADT / 2 ADT + 1 CHD / 9 ADT, selector EGY (never reissued). Retrieve: voidCapability FullVoidOnlyAllowed, every ticket Booked.', 'Void with every ticket of the booking in voidTickets (same day).', 'Retrieve; Void the remaining ticket again.'],
    expected: 'Void 200 and every ticket Voided (voidCapability FullVoidOnlyAllowed = all or nothing), or a 409 that changes nothing. Never a partial void reported as a failure.',
    actual: 'Seen on 3 of 41 multi-passenger voids in this run (the other 38 returned 200). Void returns 409 NDC-INT-UNC-Z9999 "ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS" (with OriginalSupplierRequest/Response in the body), yet all tickets but one ARE voided: ZJFGYG 2 tickets -> PAX3 772453758682 left Booked; ZJER28 3 tickets -> PAX2 772453758690 left; ZJGKWC 9 tickets -> PAX10 772453758720 left. Retrieve then says bookingStatus Booked, voidCapability VoidNotAllowed, and a second Void returns 409 "400: Error occurred while getting response from MS supplier". The PNRs stay partly ticketed and cannot be cleaned up through the API.',
    cases: [['MS-SPL-NEG-01', /^Retrieve$/], ['MS-SPL-NEG-25', /^Retrieve$/], ['MS-SPL-BND-02', /^Retrieve$/]], cleanupVoids: ['MS-SPL-NEG-01:ZJFGYG', 'MS-SPL-NEG-25:ZJER28', 'MS-SPL-BND-02:ZJGKWC'] },
];
// existing cards that the run reproduced (comment only)
const EXISTING = [
  { rx: /paxIds are not validated/i, text: 'Unknown, blank, duplicated, foreign-booking, very long and special-character paxIds are still accepted on ne-5 (200, whole booking priced). The sent value is not echoed back.', cases: [['MS-SPL-NEG-01', /Reshop_/], ['MS-SPL-NEG-12', /Reshop_A_with_B/], ['MS-SPL-NEG-15', /Reshop_/], ['MS-SPL-NEG-14', /Reshop_/], ['MS-SPL-NEG-03', /Reshop_/], ['MS-SPL-NEG-06', /Reshop_/]] },
  { rx: /can be read and reshopped with selectors UAE and KSA/i, text: 'Reproduced on ne-5: a split Reshop on an EGY booking with credentialsSelector UAE returns 200 with 16 offers.', cases: [['MS-SPL-NEG-17', /Reshop_/]] },
  { rx: /accept an offerId that belongs to a different response/i, text: 'Reproduced on ne-5: Reprice with booking A\'s Reshop responseId and booking B\'s offerId returns 200 and prices B\'s offer.', cases: [['MS-SPL-NEG-13', /Reshop|Reprice/]] },
  { rx: /Error responses return the raw supplier XML/i, text: 'Reproduced on ne-5: 409 bodies of Retrieve after Void, Reshop on a voided booking, Void after Exchange and the failed multi-passenger Voids carry OriginalSupplierRequest/OriginalSupplierResponse (IATA_OrderViewRS / IATA_OrderCancelRS SOAP).', cases: [['MS-SPL-NEG-16', /AfterVoid/], ['MS-SPL-E2E-01', /AfterVoid/], ['MS-SPL-E2E-02', /PostExchange_Void/]] },
  { rx: /A reissued PNR cannot be voided/i, text: 'Reproduced on ne-5: after an Exchange, Exchange/Retrieve now say voidCapability VoidNotAllowed and Void returns 409 (consistent with the field). Reissued PNRs left active: ZJEXUG, ZJFMJD, ZJH7QQ, ZJGZXX.', cases: [['MS-SPL-E2E-02', /Exchange|PostExchange/]] },
];
const rt = (s) => { const out = []; s = String(s); for (let i = 0; i < s.length; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return out; };
const blk = (type, s) => ({ object: 'block', type, [type]: { rich_text: rt(s) } });
const code = (s) => ({ object: 'block', type: 'code', code: { language: 'plain text', rich_text: rt(s) } });
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let cur, rows = []; do { const r = await api('POST', `databases/${DB}/query`, { page_size: 100, start_cursor: cur }); if (r.status !== 200) throw new Error('query ' + r.status); rows.push(...r.j.results); cur = r.j.has_more ? r.j.next_cursor : undefined; } while (cur);
const cards = rows.map(p => ({ id: p.id, url: p.url, t: p.properties.Issue.title.map(x => x.plain_text).join(''), status: p.properties.Status?.status?.name }));
const out = [];
for (const b of NEW) {
  const dup = cards.find(c => norm(c.t) === norm(b.title) || b.match.test(c.t));
  const cidLines = b.cases.flatMap(([c, rx]) => cids(c, rx));
  if (b.cleanupVoids) for (const cv of b.cleanupVoids) { const [c, p] = cv.split(':'); const j = JSON.parse(fs.readFileSync(path.join(ROOT, c, `Cleanup_${p}_req_res.json`), 'utf8')); cidLines.push(`${c} · ${p} Void (${j.call.req.voidTickets.length} tickets) · HTTP ${j.call.status} · ${j.call.correlationId} · ${j.call.at}`, `${c} · ${p} Retrieve after Void · HTTP ${j.retrieveAfter.status} · ${j.retrieveAfter.correlationId} · ${j.retrieveAfter.at}`); }
  const evid = [...new Set(b.cases.map(([c]) => c))].map(c => `retests/egyptair_split_ne5_2026-12-15/${c}/ (_chain.md + one req/res JSON per call)`);
  const children = [blk('paragraph', `Priority: ${b.priority} · ${ENV}`), blk('heading_3', 'Steps to reproduce'), ...b.steps.map(s => blk('numbered_list_item', s)),
    blk('heading_3', 'Expected'), blk('paragraph', b.expected), blk('heading_3', 'Actual'), blk('paragraph', b.actual),
    blk('heading_3', 'Correlation IDs (case · step · HTTP · id · UTC)'), code(cidLines.join('\n')),
    blk('heading_3', 'Evidence (local; raw staging payloads, credentials redacted)'), ...evid.map(e => blk('bulleted_list_item', e))];
  const rec = { key: b.key, title: b.title, priority: b.priority, cids: cidLines.length };
  if (dup) { rec.action = 'duplicate: not created'; rec.existing = dup.url; out.push(rec); console.log(b.key, 'DUPLICATE of', dup.url); continue; }
  if (DRY) { rec.action = 'dry'; rec.children = children.length; rec.preview = cidLines.slice(0, 3); out.push(rec); console.log(b.key, 'DRY', b.title.slice(0, 90), '|', cidLines.length, 'cids'); continue; }
  const r = await api('POST', 'pages', { parent: { database_id: DB }, properties: { Issue: { title: rt(b.title) }, Status: { status: { name: 'Open' } }, Priority: { select: { name: b.priority } }, '': { people: [{ id: AHMED }] } }, children });
  rec.status = r.status; if (r.status === 200) { rec.action = 'created'; rec.url = r.j.url; rec.id = r.j.id; } else rec.error = `${r.j.code}: ${r.j.message}`.slice(0, 300);
  out.push(rec); console.log(b.key, rec.action || 'FAILED', rec.url || rec.error);
}
for (const e of EXISTING) {
  const c = cards.find(x => e.rx.test(x.t) && /egyptair/i.test(x.t));
  const cidLines = e.cases.flatMap(([cs, rx]) => cids(cs, rx)).slice(0, 12);
  const body = `QC EgyptAir Split run 2026-12-15 on ne-5 (${HOST}), selector EGY: still reproduces. ${e.text}\nCorrelation IDs:\n${cidLines.join('\n')}\nEvidence: retests/egyptair_split_ne5_2026-12-15/. Status not changed${c ? ` (${c.status})` : ''}; QC keeps this as a reported finding.`;
  const rec = { existing: c?.t?.slice(0, 120) ?? `NOT FOUND (${e.rx})`, url: c?.url, len: body.length };
  if (!c) { out.push(rec); console.log('existing card not found', e.rx); continue; }
  if (DRY) { rec.action = 'dry comment'; out.push(rec); console.log('comment DRY ->', c.t.slice(0, 90), '|', c.status); continue; }
  const r = await api('POST', 'comments', { parent: { page_id: c.id }, rich_text: rt(body) }); rec.status = r.status; rec.action = r.status === 200 ? 'comment added' : `comment failed ${r.j.message}`;
  out.push(rec); console.log('comment', r.status, '->', c.t.slice(0, 90));
}
fs.writeFileSync(DRY ? path.join(process.env.TEMP, 'ms_split_notion_dry.json') : path.join(ROOT, '_notion_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
