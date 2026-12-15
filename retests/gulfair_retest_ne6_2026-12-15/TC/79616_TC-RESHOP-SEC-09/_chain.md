# 79616_TC-RESHOP-SEC-09 - TC-RESHOP-SEC-09 - An oversized request body and oversized arrays are rejected without a server error or a hang

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/409
- PNRs: RXTIVB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | 5 MB body: rejected (4xx) within 60 s, no 5xx | FAIL | HTTP 200 17053 ms  |
| 2 | Reshop | Security | 5000-entry searchCriteria: rejected (4xx) within 60 s, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 5000 journeys but the booking has only 1. 3954 ms  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1495 | 7fb901b7-20c5-42a9-88c2-408aea2cc681 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4883 | 9729636f-6543-4199-80b2-72d2380bd9d1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | db39bd7a-8ad7-44fa-b30a-43bde1dd1e0c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39482 | 7952f79b-9527-4ff8-9005-43a316dfa199 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8887 | 6eccbbe3-0bee-4f06-8c9b-5ffcbc41219d | 05_Retrieve_req_res.json |
| 6 | Reshop_5MB_body | POST api/v2/Reissue/Reshop | 200 | 17053 | d0c75611-3a6d-46eb-9126-fa32b4401290 | 06_Reshop_5MB_body_req_res.json |
| 7 | Reshop_5000_searchCriteria | POST api/v2/Reissue/Reshop | 409 | 3954 | c2d37947-a750-496c-8954-9c3f4fb00c2d | 07_Reshop_5000_searchCriteria_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXTIVB / gdsPNR "" (Book, UAE); tickets GF-722137053610(Booked)
- cleanup RXTIVB: Void 200 cid f96b9798-41e3-4a02-80e8-d26a1cafc063 ["722137053610:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
