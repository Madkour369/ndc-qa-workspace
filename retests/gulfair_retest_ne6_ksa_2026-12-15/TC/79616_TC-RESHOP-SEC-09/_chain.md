# 79616_TC-RESHOP-SEC-09 - TC-RESHOP-SEC-09 - An oversized request body and oversized arrays are rejected without a server error or a hang

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-RESHOP-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/409
- PNRs: RNNXOM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | 5 MB body: rejected (4xx) within 60 s, no 5xx | FAIL | HTTP 200 16214 ms  |
| 2 | Reshop | Security | 5000-entry searchCriteria: rejected (4xx) within 60 s, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 5000 journeys but the booking has only 1. 4462 ms  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1495 | e0773946-9b10-42ae-b929-3952a8774809 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5472 | d9982286-4f54-4004-88fd-325f0c3d4cc6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 164 | f2c61e01-3e66-44f5-bf25-c16a3e96ecf1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38684 | 57327680-2c26-4658-b95c-479ea70cfa40 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9356 | ab2d3578-6d57-4b4c-bd53-236fe528118b | 05_Retrieve_req_res.json |
| 6 | Reshop_5MB_body | POST api/v2/Reissue/Reshop | 200 | 16214 | 568ecf67-f0ac-4d0f-8084-e33795ef7328 | 06_Reshop_5MB_body_req_res.json |
| 7 | Reshop_5000_searchCriteria | POST api/v2/Reissue/Reshop | 409 | 4462 | aa4a9ad8-9c16-420f-af8b-6f7108e577a2 | 07_Reshop_5000_searchCriteria_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RNNXOM / gdsPNR "" (Book, KSA); tickets GF-722137054049(Booked)
- cleanup RNNXOM: Void 200 cid b628953d-f481-4b79-89d9-0728703c1e2b ["722137054049:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
