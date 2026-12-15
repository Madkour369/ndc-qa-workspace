# AM-SPL-NEG-03 - Duplicate passengerIds are rejected

- Run: 2026-12-15T14:12:48.098Z -> 2026-12-15T14:13:00.529Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1631 | ba410f51-f677-40a5-a1be-66b11c6823bf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1296 | ae872647-39da-446b-8fab-2e8d400428dd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 135 | 9b729bd0-e7d3-4d43-99a5-52f50c5d6a2d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9344 | 641232fe-f68d-400d-9538-51ec5bb24b04 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
