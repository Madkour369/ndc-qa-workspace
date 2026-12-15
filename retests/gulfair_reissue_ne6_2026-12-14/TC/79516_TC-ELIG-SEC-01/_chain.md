# 79516_TC-ELIG-SEC-01 - TC-ELIG-SEC-01 - Eligibility without the x-api-key header returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OYGYWY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | no x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1367 | c8032085-61a9-4d78-9a56-2c4c0fe35317 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5147 | 4cdc4a78-c622-4cf6-86df-eb047e5e6295 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 9a79afff-0183-47f4-8472-ba620fa6a20e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38772 | 363c5d88-5b70-43b3-ab28-ea5dbc3210c3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12575 | 93ecb9d8-f9bd-43c4-8edd-955394b2b784 | 05_Retrieve_req_res.json |
| 6 | Eligibility_NoApiKey | POST api/v2/Reissue/Eligibility | 401 | 125 | a66bdb3f-c29d-44c0-914c-6608a1cbbfc9 | 06_Eligibility_NoApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGYWY / gdsPNR "" (Book, UAE); tickets GF-722137052402(Booked)
- cleanup OYGYWY: Void 200 cid 2dc7f437-167b-4fe3-8fc2-708fe6ebdbdf ["722137052402:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
