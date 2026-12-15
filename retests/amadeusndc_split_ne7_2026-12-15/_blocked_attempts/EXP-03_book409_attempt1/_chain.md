# EXP-03 - Split endpoint shape: move one adult (no infant) out of a 2 ADT + 1 CHD + 1 INF booking; Retrieve parent and new PNR (no reissue)

- Run: 2026-12-15T13:54:29.503Z -> 2026-12-15T13:54:44.938Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2788 | c1c51b6a-24a2-47d3-b9e8-71f0122e86b8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1629 | d3be3a3d-9291-436a-9757-dea2278d6dda | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | 68fb64a0-30ba-40c4-b987-746f6644a6a0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 10832 | d5edf57f-226b-4c54-b133-4165eda4893d | 04_Book_req_res.json |

## Observations

- offer 36904.2 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
