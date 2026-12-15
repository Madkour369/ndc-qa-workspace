# GF-POS-04 - 1 ADT + 1 INF OW date change exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-03, TC-RI-REVIEW-POS-02; #66441 bug patterns: #78792
- **Verdict: BLOCKED**
- AddPassengerDetails HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | undefined: Adult (Ahmed Automation) and Infant (Taha Automation) data is too long: 75 characters, but the maximum allowed is 57 because the adult and infant have the same last name. The count includes, for both
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1326 | 6113899c-3e6a-41ca-89cd-a7c5a4d96d2d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5019 | 6badcd5a-d8d8-4b3f-8362-91ebe5fe67f7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 400 | 176 | 2c7180d3-51d5-47dc-ad84-ee738df7b9ad | 03_AddPassengerDetails_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
