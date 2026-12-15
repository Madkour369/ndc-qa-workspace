# 79713_TC-SPLIT-REG-04 - TC-SPLIT-REG-04 - A non-split Exchange on a supplier without split support returns originalPnr null

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-SPLIT-REG-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SMEZSI (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Reshop accepted (HTTP 200 with offers) | PASS | HTTP 200; 20 offers priced for ADTx1; sent [{"passengerTypeCode":"ADT","count":1}] |
| 2 | Exchange | Regression | HTTP 200 and originalPnr null | PASS | HTTP 200; originalPnr absent (treated as null) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1290 | ab6446f2-0049-40dc-97a8-3abb8df73cc4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5053 | b346cdd5-6974-4399-a7f5-06abdcbbbdb7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | b83dc990-a463-42b2-8e13-fde8938ed5f8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39259 | f7a885d2-fac8-40af-ad55-d8c616cc132f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9745 | e606fbac-0f75-48d5-b99d-aec0128c0c21 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeNoPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 11154 | 4479ed33-43bb-4cc6-9e28-b1672e14e2dc | 06_Retrieve_BeforeNoPaxIds_req_res.json |
| 7 | Reshop_NoPaxIds | POST api/v2/Reissue/Reshop | 200 | 12304 | 3985daa0-c535-4a76-9811-1ea7c11cd123 | 07_Reshop_NoPaxIds_req_res.json |
| 8 | Reprice_NoPaxIds | POST api/v2/Reissue/Reprice | 200 | 8213 | 2fcfe94a-3de4-4968-946c-93243969d482 | 08_Reprice_NoPaxIds_req_res.json |
| 9 | Exchange_NoPaxIds | POST api/v2/Reissue/Exchange | 200 | 32785 | a805bd64-78e4-4958-91c3-0b6503d1a48a | 09_Exchange_NoPaxIds_req_res.json |
| 10 | Retrieve_AfterNoPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 9478 | 0f99bf07-a630-48e3-aee5-dc4c298e86ee | 10_Retrieve_AfterNoPaxIds_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMEZSI / gdsPNR "" (Book, UAE); tickets GF-722137052775(Booked)
- cleanup SMEZSI: first Void 409 (cid 687a4960-377e-4966-a96b-dc7904ce9395), retry after 20 s 409 (cid db9b871e-7d04-4d20-aaa3-4fa3e0e0a33c)
- cleanup SMEZSI: Void 409 cid db9b871e-7d04-4d20-aaa3-4fa3e0e0a33c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
