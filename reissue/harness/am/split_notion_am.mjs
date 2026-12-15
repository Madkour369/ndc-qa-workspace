// AmadeusNDC Split + Reissue suite (ne7, 2026-12-15): creates Notion cards AMS-BUG-01..10 in Issue Tracking for
// Abdelrahman Said (Status Open) and adds reproduction comments on existing AmadeusNDC cards (statuses unchanged).
// Duplicate check first (same AMS id, same title, or a matching AmadeusNDC card).
// usage: node split_notion_am.mjs [dry]   -> retests/amadeusndc_split_ne7_2026-12-15/_notion_result.json
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DRY = process.argv[2] === 'dry';
const ROOT = 'C:/Users/Sheen/Desktop/Availability/retests/amadeusndc_split_ne7_2026-12-15';
const R = 'retests/amadeusndc_split_ne7_2026-12-15/';
const DB = '42f64d547cab801e8ff7c4b3aa8de0fd'; const ABDELRAHMAN = '42fd872b-594c-81d0-b41d-0002f20770df'; // Abdelrahman Said (AmadeusNDC developer)
const T = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const H = { Authorization: 'Bearer ' + T, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const api = async (m, u, b) => { const r = await fetch('https://api.notion.com/v1/' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, j: await r.json() }; };
const ENV = 'Environment: ne7 Container App (https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/) · Supplier AmadeusNDC (Air Cairo SM, CAI-JED/RUH), credentialsSelector EGY (EGP) · API v2 · Related: User Story #83682 "Implement Amadeus Reissue + Split PNR", Task #83707 "Implement Split Pnr AmadeusNDC" · Found 2026-12-15 by the QC AmadeusNDC Split + Reissue suite (66 cases).';
const chain = (label, rows) => [label, ...rows.map(r => '  ' + r)];
const ORPH = JSON.parse(fs.readFileSync(path.join(ROOT, '_summary.json'), 'utf8')).orphans;

const NEW = [
  { id: 'AMS-BUG-01', priority: 'High', area: 'Split', endpoint: 'FlightBooking/Split', match: /child.*alone|unaccompanied/i,
    title: 'A child (CHD) can end up travelling alone: Split moves a child alone to a new PNR, and two single-adult splits leave the child alone on the parent PNR',
    steps: ['Book CAI-JED for 2 ADT + 1 CHD (EGY). Retrieve: PAX2 ADT, PAX3 ADT, PAX4 CHD.',
      'Case A (AM-SPL-NEG-11, PNR 9FNPN2): Split splitPassengers [{passengerTypeCode CHD, count 1, passengerIds [PAX4]}].',
      'Case B (AM-SPL-NEG-31, PNR 9FOIXM): Split [{ADT,1,[PAX2]}] (allowed, PAX3 stays with the child), then Split [{ADT,1,[PAX3]}].',
      'Retrieve the parent and the new PNRs.'],
    expected: 'A split that leaves a child without an adult on either PNR is rejected with a 4xx business error (the same way an infant alone is rejected: AM-SPL-NEG-09 returns 409), and no new PNR is created.',
    actual: 'Case A: Split 200 (cid d63c63be) creates new PNR 9FOVWW holding only PAX4 CHD. Case B: the second Split 200 (cid b3ea5cfb) creates 9FPHQS with PAX3, and the parent 9FOIXM is left with only PAX4 CHD (Retrieve e5d6b936). The platform has no unaccompanied-minor rule for CHD; for INF it does. Note: the single call that moves both adults at once (AM-SPL-NEG-12) is refused only by Amadeus (43286 multiple passenger split), not by a platform rule. All PNRs voided.',
    cids: [...chain('AM-SPL-NEG-11 (9FNPN2 -> 9FOVWW):', ['01 Search 67f145d7-b351-4624-948c-3a3edb2e43d8', '02 FareConfirm b84af856-d51a-42f7-9272-d736dfb2609c', '03 AddPassengerDetails 7807225d-830b-4f61-92b6-93455be685b4', '04 Book 11e54ec8-4386-42d4-8963-5787979cb0c9', '05 Retrieve 821205a6-ff98-4d50-b572-e176129a0b94', '06 Split_ChildOnly 200 d63c63be-0c96-4829-bdf7-76734599671a', '07 Retrieve_After c8df8bcf-1c5c-495e-8c56-6dfde2cc517f']),
      ...chain('AM-SPL-NEG-31 (9FOIXM -> 9FP8BC, 9FPHQS):', ['01 Search 646697ca-b3b9-4a9c-bb4f-c15bf8fe5c3e', '02 FareConfirm 9c42c508-f797-4928-a72b-e185526bd6c0', '03 AddPassengerDetails f5e4c6ba-d6a1-4602-8c6c-488fe291975e', '04 Book caf72d0c-ed79-4e5e-9ad1-60cf8b74a746', '05 Retrieve 85eb14af-2afc-4b85-96c8-6eae75cccd3f', '06 Split_FirstAdult 200 6195bb64-5b34-4c6d-8f68-fd0947bc7344', '07 Split_SecondAdult_ChildLeftAlone 200 b3ea5cfb-fe93-4314-af33-bc5304ca6e08', '08 Retrieve_After e5d6b936-3b9c-4c5f-8b05-61ab3070f0bf'])],
    evidence: [R + 'AM-SPL-NEG-11/', R + 'AM-SPL-NEG-31/', R + 'AM-SPL-NEG-09/ (infant alone: correctly rejected)'] },

  { id: 'AMS-BUG-02', priority: 'High', area: 'Split', endpoint: 'FlightBooking/Split', match: /Multiple passenger split|43286/i,
    title: 'Split of more than one seated passenger in one call fails with raw Amadeus error 43286 "Multiple passenger split is not allowed" although the API accepts count up to 9',
    steps: ['Book 3 ADT (AM-SPL-POS-03, PNR 9FLA6M) or 2 ADT + 1 CHD (AM-SPL-POS-06, PNR 9FLZGT).',
      'Split two passengers in one call: [{ADT,2,[PAX3,PAX4]}] (POS-03) or [{ADT,1,[PAX3]},{CHD,1,[PAX4]}] (POS-06).'],
    expected: 'The swagger accepts several passengers (count 1-9, several splitPassengers entries), so the platform either moves all listed passengers to one new PNR (e.g. by splitting them one by one at Amadeus and merging), or rejects the request up front with a clear 400/409 stating that only one passenger (plus an infant) can be split per call. Swagger documents the limit.',
    actual: 'HTTP 409 NDC-INT-UNC-Z9999, Context "43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger." (POS-03 cid fc8ae9a5, POS-06 cid 24b49fe5), with the raw Amadeus SOAP in OriginalSupplierRequest/Response (see AMS-BUG-04). Works: one adult with its infant (AM-SPL-POS-05, 200 -> 9FM2HK) and one passenger at a time (AM-SPL-POS-12: two consecutive single splits, 200/200). Bookings voided.',
    cids: [...chain('AM-SPL-POS-03 (9FLA6M):', ['01 Search 611d1773-1819-4824-8b5b-3c408ee35eb8', '02 FareConfirm c29f8fad-422d-427e-a7d1-57fddb2d74a0', '03 AddPassengerDetails 1b2d4c4b-e733-44e0-acc3-240399087e7b', '04 Book f3a102f3-2143-4e6d-8a46-0d13b93ab415', '05 Retrieve 5d5e2760-2982-40ac-9227-7793fedae7ce', '06 Split_2of3 409 fc8ae9a5-a8af-48ea-a6b1-d9fc8452ec0a']),
      ...chain('AM-SPL-POS-06 (9FLZGT):', ['01 Search 8d2c2ac0-5f01-406b-89a9-4cb9f9241255', '02 FareConfirm a128bd56-4028-44d8-9f44-53862349ac8c', '03 AddPassengerDetails 756bb4d7-139d-45bc-8c50-b7dddd8e8f7e', '04 Book 5fa1bf83-6b21-4bb8-8fac-e4857ee6d791', '05 Retrieve 989cd3b9-3c76-42e5-bf2b-e6c2de65f782', '06 Split_AdultAndChild 409 24b49fe5-3bab-4a71-83c0-05c514c8bd48']),
      'AM-SPL-NEG-12 Split both adults 409 a9d1c071-f10d-47fb-843a-7261ed396155'],
    evidence: [R + 'AM-SPL-POS-03/', R + 'AM-SPL-POS-06/', R + 'AM-SPL-NEG-12/', R + 'AM-SPL-POS-05/ (adult + infant: works)', R + 'AM-SPL-POS-12/ (two single splits: work)'] },

  { id: 'AMS-BUG-03', priority: 'High', area: 'Split', endpoint: 'FlightBooking/Split', match: /Split (of|after) a reissued|38658/i,
    title: 'Split of a booking that was already reissued fails: 409 "38658: Technical Error - Please contact your helpdesk"',
    steps: ['Book 2 ADT CAI-JED (AM-SPL-POS-11, PNR 9FP4AQ). Retrieve.', 'Reissue the whole booking: Eligibility -> Reshop (2 ADT, new date) -> Reprice -> Exchange (200, new tickets 3812408222848/849). Retrieve.', 'Split one adult: [{ADT,1,[PAX3]}].'],
    expected: 'Acceptance criteria of #83682 include "Passenger Split including Multiple Reissues": the split of a reissued booking returns 200 with a new PNR holding the reissued ticket and the new flight, or a clear documented business error if not supported.',
    actual: 'Split HTTP 409 NDC-INT-UNC-Z9999, Context "38658: Technical Error - Please contact your helpdesk" (cid b07526da-799d-4e27-8d78-d1c54e1f50d8), plus the raw Amadeus SOAP in the body (AMS-BUG-04). The booking stays as reissued; it cannot be voided either (BLOCKED-8), so 9FP4AQ remains active on staging.',
    cids: chain('AM-SPL-POS-11 (9FP4AQ):', ['01 Search 3206b827-2b71-4ffe-8d03-ddee92d23d48', '02 FareConfirm 6f5d9461-c58e-4b91-8784-7970f33ee0a5', '03 AddPassengerDetails 8c9b6135-35c7-4e1a-978d-41e7be8fd12b', '04 Book e71651ed-a31d-41b1-a437-d41ef2d914e4', '05 Retrieve 6e6f07ed-2888-46c2-85be-44658652ecd6', '06 Retrieve_BeforeReissue 1aac6cbf-56c9-48e7-a19b-d8e67e553ff8', '07 Eligibility 83108083-2479-4956-aa01-d7265c19ff85', '08 Reshop da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7', '09 Reprice 7ee2cd8f-8abd-42ec-9c71-ef0387a696b7', '10 Exchange 99031afa-367c-4042-8679-e8370229ccab', '11 Retrieve_AfterExchange c846aa14-10c0-445c-8b8f-82e1ef3337da', '12 Split_AfterReissue 409 b07526da-799d-4e27-8d78-d1c54e1f50d8']),
    evidence: [R + 'AM-SPL-POS-11/'] },

  { id: 'AMS-BUG-04', priority: 'High', area: 'Split', endpoint: 'FlightBooking/Split, FlightBooking/Book', match: /raw Amadeus SOAP|OriginalSupplierRequest/i,
    title: 'Split and Book error responses return the raw Amadeus SOAP request/response (OriginalSupplierRequest/Response) including the security header with PseudoCityCode, Username, Nonce and Password elements',
    steps: ['Call Split so that Amadeus refuses it, e.g. two passengers (AM-SPL-NEG-12), a voided booking (AM-SPL-NEG-18), an unknown PNR ZZZZZZ (AM-SPL-NEG-24), a reissued booking (AM-SPL-POS-11).', 'Read the 409 body. Same for Book when it returns 409 "119: UNABLE TO RETRIEVE PNR" (AMS-BUG-06).'],
    expected: 'Error bodies carry only the platform error (errorCode, errorMessage, context). OriginalSupplierRequest / OriginalSupplierResponse are null outside debug, as for validation errors (e.g. AM-SPL-NEG-08 400: both null). The earlier card for Reshop ("Error responses return the raw Amadeus request/response XML, including the agency PCC", Resolved) is fixed there, but the new Split endpoint and Book still do it.',
    actual: 'The 409 bodies contain "OriginalSupplierRequest": "<soapenv:Envelope ...><sec:AMA_SecurityHostedUser><sec:UserID POS_Type=\\"1\\" PseudoCityCode=\\"...\\" AgentDutyCode=\\"SU\\" .../><oas:Security> with a UsernameToken (Username, Nonce and a PasswordDigest password element)" and the full Amadeus response (order data). Seen in NEG-12 (a9d1c071), NEG-18 (1bcae485), NEG-24 (a7d788ad), POS-11 (b07526da), POS-03 (fc8ae9a5), POS-06 (24b49fe5) and every Book 409 "119" (e.g. 8af6c247). The API itself shows Username and Nonce as ***, but returns PseudoCityCode and Password values (redacted to <masked> by our capture, so the attached files do not contain them).',
    cids: ['Split 409 a9d1c071-f10d-47fb-843a-7261ed396155 (AM-SPL-NEG-12)', 'Split 409 1bcae485-e438-479c-b9f5-fb0456e6ae73 (AM-SPL-NEG-18, voided booking 9FMLT8)', 'Split 409 a7d788ad-2831-4cc1-a946-4a5322c792fd (AM-SPL-NEG-24, pnr ZZZZZZ)', 'Split 409 b07526da-799d-4e27-8d78-d1c54e1f50d8 (AM-SPL-POS-11)', 'Book 409 8af6c247-c167-49a4-bb89-45a2205598d8 (order SM3819FL8T800)', 'Clean 400 for comparison: a024a45f-1c05-4e39-9530-e21054036815 (AM-SPL-NEG-08, OriginalSupplierRequest null)'],
    evidence: [R + 'AM-SPL-NEG-12/06_Split_BothAdults_ChildLeftAlone_req_res.json', R + 'AM-SPL-NEG-18/', R + 'AM-SPL-NEG-24/', R + 'AM-SPL-POS-11/', R + '_blocked_attempts/AM-SPL-NEG-22_book119_attempt1/04_Book_req_res.json'] },

  { id: 'AMS-BUG-05', priority: 'Medium', area: 'Split', endpoint: 'FlightBooking/Retrieve, Split', match: /isSplitPnrSupported/i,
    title: 'Retrieve and Split responses return isSplitPnrSupported = false on every AmadeusNDC booking, although FlightBooking/Split succeeds on them',
    steps: ['Book 2 ADT (AM-SPL-CAP-02, PNR 9FJSBJ). Retrieve: isSplitPnrSupported false.', 'Split [{ADT,1,[PAX3]}].', 'Read isSplitPnrSupported in the Split response (new PNR 9FKRXI) and in Retrieve of both PNRs.'],
    expected: 'isSplitPnrSupported = true on ticketed AmadeusNDC bookings that FlightBooking/Split can split, so a client can decide whether to offer the split (Eligibility no longer returns isSplitSupported).',
    actual: 'false in all 22 successful Split responses and on every original and parent Retrieve (e.g. CAP-02 Retrieve 4c0c412a, Split 200 4f3618ca -> 9FKRXI; POS-01, POS-02, POS-05, POS-07, POS-12, POS-13). Eligibility returns only {"isChangeable":true}.',
    cids: chain('AM-SPL-CAP-02 (9FJSBJ -> 9FKRXI):', ['01 Search d591e1a6-e00c-449e-b989-edfec2cc32da', '02 FareConfirm 95dd4614-90ee-4f4d-bdc9-cd31ad05fc0e', '03 AddPassengerDetails d9d4bdf1-b25c-4d73-8c99-3a662eaf4e02', '04 Book a2fec518-5639-43e1-a840-b2bba00d091b', '05 Retrieve 4c0c412a-b1b0-40e7-b416-34e8ea2f8be1', '06 Split_1of2 200 4f3618ca-64ab-4caa-8551-826bf09e7cf3']),
    evidence: [R + 'AM-SPL-CAP-02/', R + 'AM-SPL-POS-01/', R + 'AM-SPL-POS-12/'] },

  { id: 'AMS-BUG-06', priority: 'High', area: 'Booking', endpoint: 'FlightBooking/Book', match: /119.*UNABLE TO RETRIEVE PNR|orphan/i,
    title: `Book returns 409 "119: UNABLE TO RETRIEVE PNR" after Amadeus has created the order: ${ORPH.length} orphan orders on staging that cannot be retrieved or voided`,
    steps: ['Search -> FareConfirm -> AddPassengerDetails -> Book an AmadeusNDC SM offer (EGY). Repeat; it happened on 20 of 95 Book calls on 2026-12-15, in bursts (14:10-14:13, 14:35-14:37 UTC), with 1 to 7 parallel clients.', 'Read the 409 body (OriginalSupplierRequest is an OrderRetrieve for the new OrderID).'],
    expected: 'When OrderCreate succeeds, Book returns 200 with pnr, gdsPNR and bookingToken (retrying the follow-up OrderRetrieve if Amadeus is not ready yet). If Book has to fail, the platform cancels the order it created, so no booking is left behind.',
    actual: 'HTTP 409 NDC-INT-UNC-Z9999, Context "119: UNABLE TO RETRIEVE PNR", returned after about 9-10 s (a successful Book takes 18-25 s). The body shows the order WAS created: OriginalSupplierRequest is an OrderRetrieve for OrderID SM3819xxxxx00. No pnr/bookingToken is returned, and Retrieve of the record locator answers 400 "Booking Token is required for AmadeusNDC", so the client cannot void them. Orphan orders (need manual cancellation in Amadeus): ' + ORPH.map(o => o.orderId).join(', ') + '. One more possible: a Book interrupted by QC at 14:12 UTC (AM-RI-04 attempt 1). Each orphan also holds seats (the SM CAI-JED 2027-01-14 flights went "waitlist closed" during the run).',
    cids: ORPH.map(o => `Book 409 ${o.at.slice(11, 19)} UTC  ${o.cid}  order ${o.orderId}`),
    evidence: [R + '_summary.json (orphans)', R + '_blocked_attempts/ (every *_book119_* folder: Search -> FareConfirm -> AddPassengerDetails -> Book 409)', R + '_blocked_attempts/EXP-03_book409_attempt1/'] },

  { id: 'AMS-BUG-07', priority: 'High', area: 'Reissue', endpoint: 'Reissue/Reshop, Reprice, Exchange', match: /E3.*Q7.*XL|re-?collected/i,
    title: 'Reissue tax handling: E3/Q7/XL are charged again on every reissue (taxDifference 128.8 per passenger even for the same fare), but Reshop/Reprice priceDetails leave them out, Reprice taxesAndFees do not add up to totalTaxAmount, and the reissued booking lists them twice (three times after a second reissue)',
    steps: ['Book 1 ADT CAI-JED (AM-RI-01, PNR 9FJTLB): Retrieve tax 6570.8 (E3 116, Q7 2, XL 10.8, YQ 188, YR 3946, QH 1622, EG 150, EQ 109, JK 100, O2 15, O9 54, S4 108, XK 150).',
      'Reshop D+37, take offer SM475 SPECIALEU; Reprice; Exchange; Retrieve.',
      'Same-fare check (AM-RI-10, PNR 9FPBO5): Reshop the booked date and read modifyPrice of an offer with the same family, base and tax as the booking (SM475 SPECIALEU 15070.8 = 8500 + 6570.8).',
      'Second reissue (AM-RI-07, PNR 9FPEN4): reissue twice and compare.'],
    expected: 'One consistent amount for the new fare across Reshop, Reprice, Exchange and the post-exchange Retrieve. If Amadeus re-collects E3/Q7/XL on reissue, Reshop/Reprice priceDetails.totalTaxAmount include them and taxesAndFees list them; Reprice taxesAndFees add up to totalTaxAmount; the reissued ticket lists each tax code once with its real amount. For the same fare, taxDifference is 0 unless the re-collection is documented as a charge.',
    actual: 'AM-RI-01: Reshop (ae2b7e55) priceDetails 14370.8 = 7800 + tax 6570.8 with taxesAndFees [] (also [] in passengerFareBreakdown and modifyPrice) while modifyPrice.taxDifference = 128.8. Reprice (fe26ee5e) totalTaxAmount 6570.8, but its taxesAndFees sum to 6699.6 (E3 232, Q7 4, XL 21.6 = doubled); modifyPrice.taxesAndFees E3 116, Q7 2, XL 10.8. Exchange (f63599f5) and Retrieve after (d411e6ee): total 16661.6 = base 7800 + tax 6699.6 + PENF ancillary 2162; passenger taxesAndFees list E3 116, Q7 2, XL 10.8 TWICE. So the quoted new fare (14370.8) never matches the booking (16661.6 incl. penalty, 14499.6 without). AM-RI-10 same fare: modifyPrice baseDifference 0, taxDifference 128.8, totalPayable 1750.8 (expected 1622 = penalty). AM-RI-07 second reissue: booking tax 6570.8 -> 6699.6 -> 6828.4 (E3/Q7/XL three times) while the second Reshop still quotes tax 6570.8. Same pattern in all 15 exchanges (1 ADT: +128.8; 2 ADT: +257.6; 2 ADT + CHD + INF: +515.2, INF included; round trip: E3 +232). Also: V2 Search offers have taxesAndFees [] (FareConfirm/Book have the 13 codes). Related: BLOCKED-11 (Resolved) - the post-exchange total now adds up (base + tax + PENF ancillary), but the duplicated tax lines it reported are still there; BLOCKED-10 (Resolved) - taxDifference now equals the real tax change of the booking, the problem is that the quoted new fare leaves it out.',
    cids: [...chain('AM-RI-01 (9FJTLB, still active):', ['01 Search 2c1d6443-814a-44c1-bd27-24904fc9725c', '02 FareConfirm 7fc41683-8fe3-451a-a22d-bdf3da1fe4b5', '03 AddPassengerDetails bba14d33-ee81-4a09-ab8c-53acba8ad247', '04 Book 638bf465-ab64-4f9a-8288-11b84d37d31f', '05 Retrieve 6ca10306-e4ce-496b-ac22-0ffa3140688d', '06 Retrieve_BeforeReissue d1a96f89-e2e4-4257-9337-1a5c75728bbc', '07 Eligibility 83cb2aca-b2f4-4a13-9f4d-feaba516a03d', '08 Reshop ae2b7e55-889e-488e-8c9f-95094fc54407', '09 Reprice fe26ee5e-d790-44a4-955b-7fa87eb79399', '10 Exchange f63599f5-570d-4818-a4c8-47100ef4bd69', '11 Retrieve_AfterExchange d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634']),
      'AM-RI-10 (9FPBO5) Reshop_SameDate f0494c8d-a2f1-4adb-ae2f-a61ec444a85d',
      'AM-RI-07 (9FPEN4) Exchange 9a47c4d8-16df-4a57-a04a-f8a64a8372f4 · Second_Reshop bc8b19dc-61de-4b47-ab16-7069023da721 · Second_Exchange ba571ea4-f3a2-4332-a64e-c174ba4c0105 · Second_Retrieve_AfterExchange 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9',
      'AM-RI-08 (9FQ48T, 2 ADT + CHD + INF) Reshop 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 · Exchange 4595a441-629a-4f80-bf62-0901de5ffd60'],
    evidence: [R + 'AM-RI-01/', R + 'AM-RI-10/', R + 'AM-RI-07/', R + 'AM-RI-08/', R + 'AM-SPL-POS-08/ (split child reissued)', R + 'AM-SPL-POS-09/ (split parent reissued)'] },

  { id: 'AMS-BUG-08', priority: 'Medium', area: 'Reissue', endpoint: 'Reissue/Reshop', match: /trip type|one-way.*round trip/i,
    title: 'Reissue by trip type is not possible: Reshop rejects a one-way booking changed to a round trip with 409 "send exactly one SearchCriteria for each journey" (acceptance criterion "Reissue by Trip Type")',
    steps: ['Book 1 ADT CAI-JED one way (AM-RI-04, PNR 9FNWUZ).', 'Eligibility, then Reshop with searchCriteria [CAI-JED D+37, JED-CAI D+44].'],
    expected: '#83682 lists "Reissue by Trip Type" in its acceptance criteria: Reshop returns round-trip offers and the reissue completes; or, if the PO decides the trip type cannot change, the AC and swagger say so and the error states it (the current message talks about "changing only some journeys", which is not what the client asked).',
    actual: 'Reshop HTTP 409 NDC-INT-UNC-Z9999 "BUSINESS_CONFLICT: The booking has 1 journey(s); send exactly one SearchCriteria for each. Changing only some journeys is not supported." (cid f2370bf5). Round trip -> one way gives the same 409 (AM-RI-05). Changing only the return of a round trip works when both journeys are sent (AM-RI-06). Needs a PO decision. PNR voided.',
    cids: chain('AM-RI-04 (9FNWUZ):', ['01 Search 4eac9075-1ad2-46f7-8f26-5d0751458603', '02 FareConfirm 1ab040e6-a246-448f-9c59-302d165f1fca', '03 AddPassengerDetails e293760f-2cac-4ce6-ab60-37a6cdfcbb76', '04 Book 7a9822e0-6536-4392-ac4e-d8a5ed331173', '05 Retrieve fd90d025-3544-40f6-9da0-c3d8b2674312', '06 Retrieve_BeforeReissue aaea03e7-ece4-4272-8d53-2d01ada17ce3', '07 Eligibility 5ba21da9-a0b3-40c8-b4cb-d9b92bd902be', '08 Reshop 409 f2370bf5-75cd-445d-a064-34e095d31f33']),
    evidence: [R + 'AM-RI-04/', R + 'AM-RI-05/', R + 'AM-RI-06/'] },

  { id: 'AMS-BUG-09', priority: 'Medium', area: 'Booking', endpoint: 'FlightBooking/CancelAfterHold, Void', match: /held.*cannot be cancelled|CancelAfterHold/i,
    title: 'Held AmadeusNDC bookings (and the PNRs split from them) cannot be released: CancelAfterHold returns 409 OperationNotSupported and Void returns 409 "368 ATC REFUND NOT AUTHORIZED"',
    steps: ['Hold 2 ADT CAI-JED (AM-SPL-CAP-04, PNR 9FLAZ4, OnHold until 2026-12-17 14:00 UTC).', 'Split one adult (200 -> 9FLALU, also OnHold).', 'CancelAfterHold each PNR; then Void each PNR.'],
    expected: 'A held booking can be cancelled through the API (CancelAfterHold 200, or Void if that is the supported path), and so can a held split PNR.',
    actual: 'CancelAfterHold 409 OperationNotSupported "AmadeusNDC does not exists" (cids ab4de0c6, 0b8b8d68). Void 409 NDC-INT-UNC-Z9999 "368: ATC REFUND NOT AUTHORIZED" (post-run cids 86c2a195-95a1-4f28-89f2-666149b1eb57 and a0cb3f63-0ef9-4495-8644-7da34bd76dc0). Both PNRs stay OnHold until the hold expires. Split of the held booking itself works (cid 95cf38b5).',
    cids: chain('AM-SPL-CAP-04 (9FLAZ4 -> 9FLALU):', ['01 Search 715db92f-997c-4243-8757-44d3f28dc83e', '02 FareConfirm ec9fe8a8-eb6a-476f-a8c6-847f34f96fdb', '03 AddPassengerDetails 41f77647-4e83-4ece-9cf3-27a1c42888e5', '04 Hold 700196c5-13da-40b4-8d01-d8379143c9a8', '05 Retrieve c2c020c0-3c51-427b-a5f7-df0a9ac9912d', '06 Eligibility d3a9c345-8dd7-4ebb-9a13-a0994cb95e47', '07 Split_OnHold 200 95cf38b5-d9b1-4339-8f69-6b1bb7de33d5', '08 Retrieve_Parent ec680124-4c07-49c9-ad53-23901801da9f', '09 CancelAfterHold 9FLALU 409 ab4de0c6-7de0-4e07-aa0b-4ee098c7a908', '10 CancelAfterHold 9FLAZ4 409 0b8b8d68-dfeb-461c-8881-0351fc343407', 'Void 9FLAZ4 409 86c2a195-95a1-4f28-89f2-666149b1eb57', 'Void 9FLALU 409 a0cb3f63-0ef9-4495-8644-7da34bd76dc0']),
    evidence: [R + 'AM-SPL-CAP-04/'] },

  { id: 'AMS-BUG-10', priority: 'Low', area: 'Split', endpoint: 'FlightBooking/Split', match: /passengerIds.*(format|length)|echoed/i,
    title: 'Split passengerIds have no format or length check: a <script> value or a 500-character id gets a 409 BUSINESS_CONFLICT that echoes the value back unescaped',
    steps: ['Book 2 ADT (AM-SPL-NEG-16, PNR 9FNPI7).', 'Split [{ADT,1,["PAX<script>alert(1)</script>"]}], then [{ADT,1,["AAAA...(500 chars)"]}].'],
    expected: '400 validation error (passenger id format / max length) that does not reflect the raw input.',
    actual: '409 NDC-INT-UNC-Z9999 "BUSINESS_CONFLICT: Passenger id(s) \'PAX<script>alert(1)</script>\' are not on booking 9FMQMP ..." (cid fdbc2223) and the same with the full 500-character id (cid 85d7db1f). No 5xx, booking unchanged.',
    cids: chain('AM-SPL-NEG-16 (9FNPI7):', ['01 Search 1060d2ef-15a8-464d-8aec-365f457a2925', '02 FareConfirm 8cf16af6-4e58-4d4c-8fd3-752b823cae20', '03 AddPassengerDetails 8d601c58-7077-4f94-a13d-9203f1bf3acd', '04 Book 238a5973-d4b2-4682-97d2-9c2408010294', '05 Retrieve aea4b00d-66c4-4377-bde3-c1732b8d4713', '06 Split_SpecialCharId 409 fdbc2223-9df0-4681-ba4e-702cd05018ab', '07 Split_LongId 409 85d7db1f-6934-4483-ab03-2c7090106161']),
    evidence: [R + 'AM-SPL-NEG-16/'] },
];

const ACTIVE = ['9FLYO9', '9FMARA', '9FLOUK', '9FLG9X', '9FP4AQ', '9FMISQ', '9FPGXA', '9FJTLB', '9FOJ2A', '9FQE7N', '9FOZGW', '9FPEN4', '9FQ48T', '9FLQSX'];
const EXISTING = [
  { rx: /^\[BLOCKED-8\].*AmadeusNDC/, text: `Still reproduces: none of the ${ACTIVE.length} PNRs reissued in the suite could be voided. Void returns 409 "48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL" (e.g. AM-RI-01 9FJTLB cid 1abc4e89-4666-4b6c-a22d-b00cfac3514b; split PNR 9FLYO9 reissued in AM-SPL-POS-08 cid 6bca5b1b-d154-4a3e-b9ed-e8d38b9856de). New: voidCapability is now "None" after the Exchange, so Void and voidCapability agree (AM-SPL-E2E-02). PNRs left active on staging: ${ACTIVE.join(', ')}.` },
  { rx: /Eligibility returns 500 .*credentialsSelector is not the one of the booking/i, text: 'Same root cause on the new Split endpoint: Split of an EGY booking (9FNZOD) with credentialsSelector UAE returns HTTP 500 ServerError "Unknown error occured" (AM-SPL-NEG-19, cid e12b17d9-0f3b-4bd4-97fb-b32520b6cd5e) instead of a 4xx; the booking is unchanged. Evidence retests/amadeusndc_split_ne7_2026-12-15/AM-SPL-NEG-19/.' },
  { rx: /^\[BLOCKED-11\].*AmadeusNDC/, text: 'Partly still reproduces: the post-exchange total now adds up (base + tax + the change penalty shown as PENF ancillary), but the reissued passenger still lists E3 116, Q7 2 and XL 10.8 twice (AM-RI-01 9FJTLB: tax 6570.8 -> 6699.6, Exchange cid f63599f5-570d-4818-a4c8-47100ef4bd69, Retrieve d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634) and three times after a second reissue (AM-RI-07 9FPEN4, Second_Retrieve_AfterExchange 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9), while Reshop/Reprice quote the new fare without them. Tracked in the new card AMS-BUG-07 (assigned to Abdelrahman Said).' },
  { rx: /Error responses return the raw Amadeus request\/response XML/i, text: 'Fixed on Reshop, but the same leak is back on the new FlightBooking/Split endpoint and on FlightBooking/Book 409 "119": OriginalSupplierRequest holds the SOAP envelope with the AMA_SecurityHostedUser PseudoCityCode and the UsernameToken (Username, Nonce, Password elements). New card AMS-BUG-04 (assigned to Abdelrahman Said); status of this card not changed.' },
];

const rt = (s) => { const out = []; s = String(s); for (let i = 0; i < s.length; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return out; };
const blk = (type, s) => ({ object: 'block', type, [type]: { rich_text: rt(s) } });
const code = (s) => ({ object: 'block', type: 'code', code: { language: 'plain text', rich_text: rt(s) } });
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let cur, rows = []; do { const r = await api('POST', `databases/${DB}/query`, { page_size: 100, start_cursor: cur }); if (r.status !== 200) throw new Error('query ' + r.status); rows.push(...r.j.results); cur = r.j.has_more ? r.j.next_cursor : undefined; } while (cur);
const cards = rows.map(p => ({ id: p.id, url: p.url, t: p.properties.Issue.title.map(x => x.plain_text).join(''), status: p.properties.Status?.status?.name }));
const out = [];
for (const b of NEW) {
  const title = `[${b.id}][AmadeusNDC][${b.area}][${b.endpoint}] – ${b.title}`;
  const dup = cards.find(c => c.t.startsWith(`[${b.id}]`) || norm(c.t) === norm(title) || (b.match.test(c.t) && /amadeus/i.test(c.t)));
  const children = [blk('paragraph', `Priority: ${b.priority} · ${ENV}`), blk('heading_3', 'Steps to reproduce'), ...b.steps.map(s => blk('numbered_list_item', s)),
    blk('heading_3', 'Expected'), blk('paragraph', b.expected), blk('heading_3', 'Actual'), blk('paragraph', b.actual),
    blk('heading_3', 'Correlation IDs'), code(b.cids.join('\n')),
    blk('heading_3', 'Evidence (local; raw staging payloads, credentials redacted)'), ...b.evidence.map(e => blk('bulleted_list_item', e))];
  const rec = { id: b.id, title, priority: b.priority };
  if (dup) { rec.action = 'duplicate: not created'; rec.existing = dup.url; rec.existingTitle = dup.t; out.push(rec); console.log(b.id, 'DUPLICATE of', dup.t.slice(0, 100)); continue; }
  if (DRY) { rec.action = 'dry'; rec.blocks = children.length; rec.len = JSON.stringify(children).length; out.push(rec); console.log(b.id, 'DRY', title.slice(0, 120), '| blocks', children.length); continue; }
  const r = await api('POST', 'pages', { parent: { database_id: DB }, properties: { Issue: { title: rt(title) }, Status: { status: { name: 'Open' } }, Priority: { select: { name: b.priority } }, '': { people: [{ id: ABDELRAHMAN }] } }, children });
  rec.status = r.status; if (r.status === 200) { rec.action = 'created'; rec.url = r.j.url; rec.pageId = r.j.id; } else rec.error = `${r.j.code}: ${r.j.message}`.slice(0, 300);
  out.push(rec); console.log(b.id, rec.action || 'FAILED', rec.url || rec.error);
}
for (const e of EXISTING) {
  const c = cards.find(x => e.rx.test(x.t) && /amadeus/i.test(x.t));
  const body = `QC AmadeusNDC Split + Reissue suite, 2026-12-15, ne7 Container App, selector EGY: ${e.text} Status not changed${c ? ` (${c.status})` : ''}.`;
  const rec = { existing: c?.t?.slice(0, 140) ?? `NOT FOUND (${e.rx})`, url: c?.url, len: body.length };
  if (!c) { out.push(rec); console.log('existing card not found', e.rx); continue; }
  if (DRY) { rec.action = 'dry comment'; out.push(rec); console.log('comment DRY ->', c.t.slice(0, 90), '|', c.status, '| len', body.length); continue; }
  const r = await api('POST', 'comments', { parent: { page_id: c.id }, rich_text: rt(body) }); rec.status = r.status; rec.action = r.status === 200 ? 'comment added' : `comment failed ${r.j.message}`;
  out.push(rec); console.log('comment', r.status, '->', c.t.slice(0, 90));
}
fs.writeFileSync(DRY ? path.join(process.env.TEMP || os.tmpdir(), 'am_split_notion_dry.json') : path.join(ROOT, '_notion_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
