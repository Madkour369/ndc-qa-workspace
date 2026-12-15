# AM-RI-08 - Date change for 2 ADT + 1 CHD + 1 INF: per-passenger penalty, base and tax differences

- Run: 2026-12-15T14:35:53.325Z -> 2026-12-15T14:36:05.841Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue mixed party; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1414 | d5cbc18c-869d-4b84-a9e5-a3858c9719a2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 787 | 0ce26484-c326-4806-834d-eb1d0052fefc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 360 | 94cab6ac-a637-4a56-b88b-ec8254775ff8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9881 | e7abc709-65ee-404c-b239-1386f9590c16 | 04_Book_req_res.json |

## Observations

- offer 48874.2 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
