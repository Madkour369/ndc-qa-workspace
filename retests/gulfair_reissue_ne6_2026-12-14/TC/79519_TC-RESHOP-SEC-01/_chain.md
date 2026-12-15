# 79519_TC-RESHOP-SEC-01 - TC-RESHOP-SEC-01 - Reshop without the x-api-key header returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: SGBFPR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | no x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1485 | 291e7750-f613-447e-83a4-f0e44b80fe42 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5272 | 2aa0cdf9-928b-4073-903f-bffca6c99b7a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | ffb0f8a8-4ad1-4fbe-8410-1d0e3eed77ea | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40115 | dadf2c51-2db5-4401-abc3-17c08820f0e5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10204 | 63190095-f8b6-4483-8343-ac9082b922b6 | 05_Retrieve_req_res.json |
| 6 | Reshop_NoApiKey | POST api/v2/Reissue/Reshop | 401 | 127 | b3f60246-bd93-4428-bfd5-52ab89a674f4 | 06_Reshop_NoApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SGBFPR / gdsPNR "" (Book, UAE); tickets GF-722137052297(Booked)
- cleanup SGBFPR: Void 200 cid 95f89cdc-ce45-457d-a85d-cc286a9cbb1f ["722137052297:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
