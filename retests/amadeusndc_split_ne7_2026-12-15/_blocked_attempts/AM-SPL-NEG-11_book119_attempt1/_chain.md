# AM-SPL-NEG-11 - A child cannot be split alone (unaccompanied minor)

- Run: 2026-12-15T14:11:46.716Z -> 2026-12-15T14:12:05.707Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pairing; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2050 | db0b8f58-8771-4fe8-a8ee-9a97190de0e8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 744 | 64d39a44-5b02-4e8f-b886-3112e4c7a084 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | f00405dc-37d9-4c46-9296-ae49c613edb1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 15985 | 70cd60bf-595c-4756-88d0-211f63958bb1 | 04_Book_req_res.json |

## Observations

- offer 31537.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
