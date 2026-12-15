# 79693_TC-SPLIT-NEG-04 - TC-SPLIT-NEG-04 - Two simultaneous Exchange calls for the same split offer produce one split only

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053035","PAX2":"722137053036"} after {"PAX1":"722137053042","PAX2":"722137053130"}; r
- PNRs: OWOQCX (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Negative | exactly one of the two simultaneous Exchanges succeeds | PASS | HTTP 200 / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again. |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053035","PAX2":"722137053036"} after {"PAX1":"722137053042","PAX2":"722137053130"}; reissued PAX1,PAX2; Exchange pnr OWOQCX (parent OWOQCX); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OWOQCX; parent OWOQCX; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3199 | f8b88d5a-7491-41cf-a281-59d8c5ef330e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6007 | 44de19b4-4365-480e-83d3-7192b39b9890 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | e8781e04-af95-4ad4-b82b-c4f009816625 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47827 | 2accfd19-a967-497f-a077-79e11cd8a6ac | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11587 | d912e439-8f1b-47b2-8181-b94e03b23b4e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10648 | 53000047-ff8a-4482-bf42-aad0994f56b6 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11266 | 66f710a8-8fc6-4e88-a081-0b41e3a476cd | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 8249 | 5bbc56a1-8c43-48b8-bbd7-dc163544162a | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Parallel_1 | POST api/v2/Reissue/Exchange | 200 | 33785 | 3faa92a9-262b-400c-bdb1-b349a5a302ca | 09_Exchange_Parallel_1_req_res.json |
| 10 | Exchange_Parallel_2 | POST api/v2/Reissue/Exchange | 409 | 541 | f14aa591-5c3a-4cfc-9f45-cdd8681162a0 | 10_Exchange_Parallel_2_req_res.json |
| 11 | Retrieve_AfterParallel | POST api/v2/FlightBooking/Retrieve | 200 | 8864 | a22bbf70-e772-4b88-b8fb-99ba768af514 | 11_Retrieve_AfterParallel_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWOQCX / gdsPNR "" (Book, UAE); tickets GF-722137053035(Booked), GF-722137053036(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OWOQCX: first Void 409 (cid e63fa64b-3723-4532-9c76-f105f79344c0), retry after 20 s 409 (cid 034e69bd-f0d4-4b14-81a3-95300640511b)
- cleanup OWOQCX: Void 409 cid 034e69bd-f0d4-4b14-81a3-95300640511b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
