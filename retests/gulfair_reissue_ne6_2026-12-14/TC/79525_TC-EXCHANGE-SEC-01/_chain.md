# 79525_TC-EXCHANGE-SEC-01 - TC-EXCHANGE-SEC-01 - Exchange without the x-api-key header returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: SAUDMN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | no x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1338 | 2cb3a76d-8960-44d7-ba11-ee5a689eae5a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5068 | 950a70fa-ec10-4452-a182-aff43148ff36 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | 5e56b10d-75df-4f05-bdcd-c8bb26568577 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39587 | 1b5499a9-edce-4da7-aa70-aea5f3614e9f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9661 | 280ad3cb-6bce-4a95-8230-599867adada0 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11748 | f0226500-509f-4ee0-82f8-3cc38a14454f | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8062 | 28f76610-c3e0-47b2-9563-52a6a92ba4f0 | 07_Reprice_req_res.json |
| 8 | Exchange_NoApiKey | POST api/v2/Reissue/Exchange | 401 | 166 | 256b1b88-6e15-46a8-a3ff-08fce51ced61 | 08_Exchange_NoApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAUDMN / gdsPNR "" (Book, UAE); tickets GF-722137052429(Booked)
- cleanup SAUDMN: Void 200 cid ff8c6227-3cd0-4cb8-bc4f-4035c570bbb0 ["722137052429:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
