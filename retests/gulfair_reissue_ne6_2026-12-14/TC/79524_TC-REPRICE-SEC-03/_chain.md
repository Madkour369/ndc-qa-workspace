# 79524_TC-REPRICE-SEC-03 - TC-REPRICE-SEC-03 - Reprice with a missing or invalid Client-Id returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REPRICE-SEC-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OZZUUI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Security | Client-Id removed -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Reprice | Security | Client-Id "Unknown-Client" -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1542 | f74e4612-56a5-4bd8-859d-7695d713bf9c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5567 | 46535a13-355e-4b8d-9f64-947eca09aabf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | 710cc1d1-bd6d-4221-affc-72d6ed400af7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41792 | 41ab92b5-c107-43f8-a484-4dfda6c764bd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9560 | 08b349b1-6bb8-44a9-afe1-bdb0b4ee23ec | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13295 | d320c916-63fc-495f-8266-217b6d2410e9 | 06_Reshop_req_res.json |
| 7 | Reprice_NoClientId | POST api/v2/Reissue/Reprice | 401 | 158 | fb94a46a-c1a0-4d3c-8933-edeb5c827a64 | 07_Reprice_NoClientId_req_res.json |
| 8 | Reprice_UnknownClientId | POST api/v2/Reissue/Reprice | 401 | 202 | c7169b6b-8fa1-4daf-9c73-ca48b5477d87 | 08_Reprice_UnknownClientId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZZUUI / gdsPNR "" (Book, UAE); tickets GF-722137052406(Booked)
- cleanup OZZUUI: Void 200 cid 1d33a738-ee63-4d7b-b479-09995779a361 ["722137052406:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
