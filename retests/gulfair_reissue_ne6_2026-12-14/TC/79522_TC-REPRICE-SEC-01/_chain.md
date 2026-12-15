# 79522_TC-REPRICE-SEC-01 - TC-REPRICE-SEC-01 - Reprice without the x-api-key header returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REPRICE-SEC-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OYHWHK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Security | no x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1721 | 3d8d07c1-93b3-4356-831c-17b6db9761d2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5261 | 28bd7771-a503-4e30-8b7f-5449a8bf7167 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 174 | eb2a7845-7aa2-4b0e-93d1-e062c8673a21 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42801 | d8855386-756f-46e0-9d08-8a66ee80570f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10438 | 35391c47-2615-45fe-b298-a48a7ce329f1 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11230 | 5a6e6ab8-c1c8-4bda-9718-7127fd9bf552 | 06_Reshop_req_res.json |
| 7 | Reprice_NoApiKey | POST api/v2/Reissue/Reprice | 401 | 166 | e4b1670e-350e-4e95-82c9-2bdb884999c6 | 07_Reprice_NoApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHWHK / gdsPNR "" (Book, UAE); tickets GF-722137052298(Booked)
- cleanup OYHWHK: Void 200 cid bcc7cc11-a68d-4e09-8605-a7c5664cf03e ["722137052298:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
