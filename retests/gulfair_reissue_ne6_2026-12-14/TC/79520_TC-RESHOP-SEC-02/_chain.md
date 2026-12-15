# 79520_TC-RESHOP-SEC-02 - TC-RESHOP-SEC-02 - Reshop with an invalid x-api-key returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OXENVD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | random x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1627 | b3699e71-5c9e-408f-bd02-529f7a8588c4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4870 | c0c6d0bd-b123-4df4-a60a-efde19bab3be | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 232 | 5ef7bbe7-05bb-42d8-b316-532854927ca4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39737 | a9d1f3d7-9988-487f-b331-7ecfee4538f5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9630 | b1432a0f-2095-4bdb-b943-c800ea7aac23 | 05_Retrieve_req_res.json |
| 6 | Reshop_InvalidApiKey | POST api/v2/Reissue/Reshop | 401 | 118 | ae9302ae-f986-4f11-a7f0-f5da8850c5a9 | 06_Reshop_InvalidApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXENVD / gdsPNR "" (Book, UAE); tickets GF-722137052400(Booked)
- cleanup OXENVD: Void 200 cid 0b780c48-b9ae-464e-8fae-4f056d1cac88 ["722137052400:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
