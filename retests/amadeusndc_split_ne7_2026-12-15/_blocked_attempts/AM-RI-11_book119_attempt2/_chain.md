# AM-RI-11 - Penalty matches the fare rules of the booked fare

- Run: 2026-12-15T14:36:05.844Z -> 2026-12-15T14:36:18.125Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue penalty rules; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1949 | ee08e80e-833c-4a7e-943d-cbcef4f93e0d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1170 | dfae5b44-009f-43ba-bf75-fe285b0adb30 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 137 | b71dcac0-fd0b-4ef0-ae5d-a3c072d062b9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 8981 | 3dd8eb2b-1256-4180-8951-7263dcf9ba7d | 04_Book_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
