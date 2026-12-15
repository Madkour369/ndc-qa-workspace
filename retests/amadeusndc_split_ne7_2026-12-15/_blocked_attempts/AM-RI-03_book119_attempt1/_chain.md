# AM-RI-03 - Same flight and date, another booking class / fare family

- Run: 2026-12-15T14:11:30.861Z -> 2026-12-15T14:11:56.066Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 13851 | cfea684c-92eb-4b52-ace2-c2df58aae729 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1505 | 3451d4a4-f6a6-4f71-9146-478972624d00 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | 777316f3-722f-4ecc-bc87-2b163bb53e63 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9642 | 55b60c2e-8308-4e3d-b0e1-759e46da47cc | 04_Book_req_res.json |

## Observations

- offer 9870.8 EGP canBeHeld true: SM475 CAI-JED 2027-01-19T06:05:00
