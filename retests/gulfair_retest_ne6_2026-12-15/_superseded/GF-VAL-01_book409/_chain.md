# GF-VAL-01 - Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RI-SEARCH-NEG-04, TC-RI-SEARCH-NEG-05, TC-RI-SEARCH-NEG-01, TC-RI-SEARCH-NEG-07, TC-RI-SEARCH-NEG-08, TC-RI-SEARCH-NEG-09, TC-RI-SEARCH-BND-01, TC-RI-SEARCH-VAL-01, TC-RI-NFR-04, TC-RI-SEC-07; #66441 bug patterns: #68613, #68621, #79451
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 400: Error occurred while getting response from GF supplier
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1493 | df8b2352-537c-4333-8897-9df2f2c61373 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5147 | 9ec3597a-2126-4f64-9acb-8e3f4523aa93 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 189 | 972da192-fe18-4b12-abe9-f5a1829eb893 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 11187 | d3c794e2-5939-4a8a-a5f4-16eb284db8cc | 04_Book_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- Book failed: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 400: Error occurred while getting response from GF supplier
