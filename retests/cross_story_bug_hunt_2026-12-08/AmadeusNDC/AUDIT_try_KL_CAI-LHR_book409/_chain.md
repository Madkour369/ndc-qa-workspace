# AmadeusNDC / AUDIT - Response-contract audit of a full 1-ADT reissue chain

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: BLOCKED** - Book 409
- PNRs: none

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 259fc012-6b6c-4222-9732-c053225d0169 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | ca175be5-55ae-4bad-bb3e-c930eb65f02a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | d56c083d-f3b2-4b40-af5c-4a41f94b5d48 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | b892c411-0f10-4ddd-94a9-9a050666f855 | 04_Book_req_res.json |

## Observations

- booked offer: KL2361 CAI-CDG 2027-01-07T02:10:00 | KL2008 CDG-AMS 2027-01-07T11:40:00 | KL1011 AMS-LHR 2027-01-07T15:45:00 (37867.03 EGP)
