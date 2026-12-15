# AM-RI-06 - Round-trip booking: change only the return date

- Run: 2026-12-15T14:35:33.986Z -> 2026-12-15T14:35:53.322Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue partial journey; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2127 | 25f5303c-cd89-49b2-9687-25db39ffc455 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1014 | 558a3579-28f5-4373-ab52-7738bf92c255 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 149 | 0e3bfa94-c0f2-4c4e-adab-3b3aab220b46 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 15960 | c0ce25c8-a211-40ff-91d2-584206f7e612 | 04_Book_req_res.json |

## Observations

- offer 27545.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00 | SM480 JED-CAI 2027-02-09T02:45:00
