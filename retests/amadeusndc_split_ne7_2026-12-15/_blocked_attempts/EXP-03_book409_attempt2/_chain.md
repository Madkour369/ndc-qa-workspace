# EXP-03 - Split endpoint shape: move one adult (no infant) out of a 2 ADT + 1 CHD + 1 INF booking; Retrieve parent and new PNR (no reissue)

- Run: 2026-12-15T13:54:52.924Z -> 2026-12-15T13:55:06.513Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2357 | 4764960e-3fc9-47bb-bcc8-7076b51472ab | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 948 | 44d508bc-4114-4675-8b01-85feba179d2d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | 95da2eaf-c472-4d10-ae85-b18ee987ac45 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 10029 | 2f4e2b65-69d0-40d2-91a8-f982e9945035 | 04_Book_req_res.json |

## Observations

- offer 36904.2 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
