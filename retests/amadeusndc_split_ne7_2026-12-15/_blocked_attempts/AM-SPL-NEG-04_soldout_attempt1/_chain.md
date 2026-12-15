# AM-SPL-NEG-04 - count does not match the number of passengerIds

- Run: 2026-12-15T14:13:00.534Z -> 2026-12-15T14:13:06.962Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-BYP-A0001 | The requested flight or class is no longer available. | 40517: GDS ERROR: UNABLE TO CREATE THE ORDER - NOT AVAILABLE AND WAITLIST IS CLOSED, NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE SM)
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2136 | 40a286dd-ede2-4a46-b0b0-62380e5a8c83 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 789 | 04ac748b-65a6-4e77-bfe8-26212667584a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 254 | 7d7dcfd3-1dbe-48f2-886f-4c897c7c5066 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 3227 | bf2eae0a-9c4b-40b6-8340-04e22016b851 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
