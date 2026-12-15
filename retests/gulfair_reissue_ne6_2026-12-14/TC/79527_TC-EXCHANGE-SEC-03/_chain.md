# 79527_TC-EXCHANGE-SEC-03 - TC-EXCHANGE-SEC-03 - Exchange with a missing or invalid Client-Id returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: SJKNNF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | Client-Id removed -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Exchange | Security | Client-Id "Unknown-Client" -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1458 | 3bf53d5d-bcc7-475e-8db8-786cac9b7d21 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4977 | 89056cd0-5642-4880-b59d-c82535f127e4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 4580ab8c-47dd-4451-ac55-434aa7f84fe2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42580 | 490e9e2f-263a-4f19-8494-50269a78297b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9581 | c3468c64-9a03-4153-82cf-02a7034a7cd9 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12703 | d3d55e4f-97d4-4f88-9bef-1bb713000d31 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8277 | ae38f6f9-b6fa-404c-8a05-be052b9a0c58 | 07_Reprice_req_res.json |
| 8 | Exchange_NoClientId | POST api/v2/Reissue/Exchange | 401 | 165 | 7b693b83-ebf4-4e7b-8a1a-147e12a3531a | 08_Exchange_NoClientId_req_res.json |
| 9 | Exchange_UnknownClientId | POST api/v2/Reissue/Exchange | 401 | 207 | 21c11b04-c059-4495-8dbf-a0263ea7b164 | 09_Exchange_UnknownClientId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SJKNNF / gdsPNR "" (Book, UAE); tickets GF-722137052523(Booked)
- cleanup SJKNNF: Void 200 cid a3f3e4c8-add5-438c-ae45-5493fbb85ae5 ["722137052523:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
