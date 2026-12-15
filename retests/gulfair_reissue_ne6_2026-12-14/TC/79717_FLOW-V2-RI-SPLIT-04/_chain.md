# 79717_FLOW-V2-RI-SPLIT-04 - FLOW-V2-RI-SPLIT-04 - A split, a second reissue of the new PNR and a Void complete end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-SPLIT-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053220","PAX2":"722137053221"} after {"PAX1":"722137053100","PAX2":"722137053224"}; r
- PNRs: OYDNQH (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053220","PAX2":"722137053221"} after {"PAX1":"722137053100","PAX2":"722137053224"}; reissued PAX1,PAX2; Exchange pnr OYDNQH (parent OYDNQH); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYDNQH; parent OYDNQH; originalPnr absent |
| 5 | Void | Integration | Void after the Exchange (there is no split-off PNR; the parent itself was reissued) (GF-BUG-07) | INFO | not voided |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2445 | 13086893-9222-4da1-8ea7-9c1ee762d0a2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5730 | 5eb2a79e-bb12-4f35-b60f-c202c7ec12ae | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 86990a60-b236-41c9-853d-6690a1cc633b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42611 | 726a8bbb-eec2-40c9-9a20-1fc2d4195f54 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9394 | 611c12c4-3958-4657-94b5-53cfbdf05ea3 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10410 | 36002586-5063-4dbb-ba83-cff7eacef1e3 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10809 | fcc02158-2895-4ec4-86aa-3bbcb7b85222 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 8749 | a27a6f45-5f6e-44b0-beed-07ce5bfc7448 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 32580 | 3305c824-1cf0-4779-8bfd-0b1ba99b300c | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9270 | 577fcbd0-a80f-450d-880f-2ed952e0756c | 10_Retrieve_AfterSplit_req_res.json |
| 11 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8721 | 18851d18-99ef-4c9b-981a-85bcfe9d526c | 11_Retrieve_BeforeVoid_req_res.json |
| 12 | Void | POST api/v2/FlightBooking/Void | 409 | 376 | 74cdd149-50b1-4739-a4ca-678b085de2bf | 12_Void_req_res.json |
| 13 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8440 | 4b100390-0f46-4d16-8515-e5f665edab52 | 13_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDNQH / gdsPNR "" (Book, UAE); tickets GF-722137053220(Booked), GF-722137053221(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OYDNQH: Void 409 cid 74cdd149-50b1-4739-a4ca-678b085de2bf ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup OYDNQH: first Void 409 (cid 345a1cd1-2df1-42e7-892e-337617911e79), retry after 20 s 409 (cid e2c0c3c6-2395-4325-9892-0e66ced3c8f1)
- cleanup OYDNQH: Void 409 cid e2c0c3c6-2395-4325-9892-0e66ced3c8f1 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
