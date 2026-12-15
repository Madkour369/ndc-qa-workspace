# 79533_TC-RETRIEVE-SEC-01 - TC-RETRIEVE-SEC-01 - Retrieve of a reissued PNR without x-api-key returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RETRIEVE-SEC-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYRNLW (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Security | no x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1362 | 45cbc402-02ab-489d-b743-fd3a78ec4d15 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5111 | 6a9e47b5-bc13-41a8-91de-7818e7f2aad9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | b0238ade-d188-483b-95b1-ccb49913bb25 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42294 | b5c1820b-0395-4e0d-9913-d009860e5754 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8559 | 1bdf085e-13c3-4ee1-9798-9fff82136226 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9699 | 01887096-4853-4737-90b8-9b21ca4d3160 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11212 | d7a1a681-72b5-4228-be57-31251ffb68f5 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8330 | 06f6cdb5-9d91-4a16-b188-ee3da6e79252 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31857 | 2ac0ef23-7eac-46a7-8991-22bd7b9ca6f0 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8141 | 42e4389b-b39b-438a-b3a0-42f0a99d4035 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_NoApiKey | POST api/v2/FlightBooking/Retrieve | 401 | 129 | 8ae6a176-2a7c-431f-a7f1-03904e512c94 | 11_Retrieve_NoApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYRNLW / gdsPNR "" (Book, UAE); tickets GF-722137052548(Booked)
- cleanup OYRNLW: first Void 409 (cid f03ceb17-32e1-499b-98e9-52399ce781d2), retry after 20 s 409 (cid 0329c8db-c5b3-4f83-80ad-48971ce5894e)
- cleanup OYRNLW: Void 409 cid 0329c8db-c5b3-4f83-80ad-48971ce5894e ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
