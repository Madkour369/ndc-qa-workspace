# AM-SPL-NEG-28 - Split of a one-passenger booking

- Run: 2026-12-15T14:12:24.161Z -> 2026-12-15T14:12:38.342Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split rule; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2415 | 5be84e41-7b57-46ba-800d-090895dc35fe | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 798 | fd2f3387-24da-4d27-9a2a-2acd55f9628d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 143 | 82eddc89-4ee0-4de1-9203-043dc1bcbdda | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 10799 | 4ee920f0-d8fe-49d8-b439-6ddca18cd82b | 04_Book_req_res.json |

## Observations

- offer 10870.8 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
