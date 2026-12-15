# AM-SPL-POS-12 - Split twice: two adults leave a three-adult booking one after the other

- Run: 2026-12-15T14:08:51.895Z -> 2026-12-15T14:09:08.352Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-BYP-A0001 | The requested flight or class is no longer available. | 40517: GDS ERROR: UNABLE TO CREATE THE ORDER - NOT AVAILABLE AND WAITLIST IS CLOSED, NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE SM)
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7631 | 4030762f-eaf0-4134-a7bd-865e51bd49e4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2397 | d6430aa2-2ffc-424b-8bb9-1fa6e4a3b5a2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 283 | 4dab99d5-ab38-41be-b3b9-8c96c8c4f93f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 6113 | 3c6906f4-bf67-4cfc-841e-72aec12691a2 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
