# 79518_TC-ELIG-SEC-03 - TC-ELIG-SEC-03 - Eligibility with a missing or invalid Client-Id returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OYGTMK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | Client-Id removed -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Eligibility | Security | Client-Id "Unknown-Client" -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1895 | d6b21089-7267-437e-90e4-a4c972d6a7cd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5100 | d940eddc-3b78-407c-9d3b-c13e10f1f733 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 62ee1545-af0b-4f95-8dd0-338a9630a643 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38052 | cf4fa757-8314-4039-8ccd-b1fd59d6d16c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9191 | 119897a9-1b6a-4377-b251-fa8c336b269d | 05_Retrieve_req_res.json |
| 6 | Eligibility_NoClientId | POST api/v2/Reissue/Eligibility | 401 | 129 | 2b276c01-4a74-41d4-92a0-49c724e0d9d6 | 06_Eligibility_NoClientId_req_res.json |
| 7 | Eligibility_UnknownClientId | POST api/v2/Reissue/Eligibility | 401 | 126 | 388b20aa-fa91-40f7-8f22-be6b6b485568 | 07_Eligibility_UnknownClientId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGTMK / gdsPNR "" (Book, UAE); tickets GF-722137052302(Booked)
- cleanup OYGTMK: Void 200 cid f7eac9d5-2fd6-493c-b37c-00cb0e32195a ["722137052302:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
