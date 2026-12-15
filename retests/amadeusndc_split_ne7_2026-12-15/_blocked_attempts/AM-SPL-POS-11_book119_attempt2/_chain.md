# AM-SPL-POS-11 - Reissue the whole booking first, then split the reissued booking

- Run: 2026-12-15T14:19:50.834Z -> 2026-12-15T14:20:05.971Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue + Split; type: End-to-end
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3370 | 26770b31-7ff4-46ea-b05b-ceb19761fd92 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 992 | cd853914-b6e6-4ec5-b021-a837c3a2a377 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 967bc87d-4711-4405-bf19-fb8eaa90a69e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 10592 | d6386195-74e2-47a6-9dd5-0ced97ad84b3 | 04_Book_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
