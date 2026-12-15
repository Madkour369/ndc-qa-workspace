# AM-SPL-NEG-27 - Repeating the same Split after the passenger already moved

- Run: 2026-12-15T14:12:18.164Z -> 2026-12-15T14:12:24.160Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split idempotency; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-BYP-A0001 | The requested flight or class is no longer available. | 40517: GDS ERROR: UNABLE TO CREATE THE ORDER - NOT AVAILABLE AND WAITLIST IS CLOSED, NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE SM)
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2145 | 18781511-ab7e-4b73-be01-b73330c8e45b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 802 | 351b0544-9dc9-4d2f-af0b-2a84ac15b4e9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 281 | a67b770f-5837-4708-8c2a-a56768078ef7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 2744 | c28b2c0f-e667-4330-b2dd-bc7d3faa89b0 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
