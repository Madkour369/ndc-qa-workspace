# 79526_TC-EXCHANGE-SEC-02 - TC-EXCHANGE-SEC-02 - Exchange with an invalid x-api-key returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OPDPEH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | random x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1419 | 06b19b8e-0ce5-4a7d-8290-d73d83b4c5a4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5141 | 4db6031d-ace0-48fd-9294-2142e4668171 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | ff4af94d-69d5-45cd-b5c6-58570e03ab4c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45226 | 700f6205-26c4-4fee-b12d-3f396bfe5732 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9530 | 85ba7dd6-9301-4b5a-ab07-c232fa0eb39f | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10603 | e9b25a81-5f33-488f-aeb7-660bef92a70a | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8071 | 63c0edb1-ee9b-4b47-bb36-abfc050d78af | 07_Reprice_req_res.json |
| 8 | Exchange_InvalidApiKey | POST api/v2/Reissue/Exchange | 401 | 168 | b5b9bd01-ee92-4ee6-9c6f-a71072591c2f | 08_Exchange_InvalidApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPDPEH / gdsPNR "" (Book, UAE); tickets GF-722137052424(Booked)
- cleanup OPDPEH: Void 200 cid 1f69d8f8-a387-4da5-8a84-37840e15109e ["722137052424:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
