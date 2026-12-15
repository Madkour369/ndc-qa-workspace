# AM-SPL-NEG-25 - passengerIds as a string, not an array

- Run: 2026-12-15T14:11:09.355Z -> 2026-12-15T14:11:20.291Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1476 | e8e0ed46-21ed-44fb-80f8-a9acd18739e8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 753 | 20d2ab0a-574f-4e09-ad8b-4c46924a3a77 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 136 | d5561986-f9ef-4e5a-843e-6b3312c9968a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 8547 | bebee494-af24-407a-9c00-5c6f916664d5 | 04_Book_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
