# AM-SPL-POS-03 - Split two of three adults together

- Run: 2026-12-15T14:13:05.984Z -> 2026-12-15T14:13:18.035Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1889 | 12f04ca0-a1c3-4a01-8a7e-a9837823aa32 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 793 | 8384d78a-55ac-4f69-bdc7-276785f39115 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | 55531543-d9cc-43a1-943d-fe4e093e2224 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9205 | 4e4282f5-b1fb-4364-a2cb-987fa264abf9 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM479 CAI-JED 2027-01-14T22:40:00
