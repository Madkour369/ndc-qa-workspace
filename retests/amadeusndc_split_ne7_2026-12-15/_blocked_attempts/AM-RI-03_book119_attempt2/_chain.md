# AM-RI-03 - Same flight and date, another booking class / fare family

- Run: 2026-12-15T14:37:51.669Z -> 2026-12-15T14:38:03.004Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue booking class; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1416 | cd9b3654-1801-4884-a640-74196967f777 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1239 | 926ca58a-7cc9-4d23-8107-820dc9958e29 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | fbbdc6ae-ca13-474b-935d-8b1d92ce5e3d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 8505 | cc33e6c1-ab82-44c0-9418-7c624584ffdd | 04_Book_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
