# AmadeusNDC / NOKEY - Retrieve without / with an invalid x-api-key (source 69136 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: PASS**
- PNRs: 8ALEHM

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RETRIEVE-NO-KEY | 69136 | PASS | no key -> HTTP 401 {"Status":401,"TransactionId":"7ce899da-69fa-4e71-b0f8-d452fcb1b4e5","ErrorCode":"AuthenticationError","ErrorMessage":"Authentication error. Please ch | 7ce899da-69fa-4e71-b0f8-d452fcb1b4e5 |
| RETRIEVE-INVALID-KEY | 69136 | PASS | invalid key -> HTTP 401 {"Status":401,"TransactionId":"6bf517ea-07c6-429e-885b-c393d7d80570","ErrorCode":"AuthenticationError","ErrorMessage":"Authentication error. Please ch | 6bf517ea-07c6-429e-885b-c393d7d80570 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 074ca422-2642-4377-9751-d0ad7936e8b3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | fafe9505-cdef-43d3-8242-6a8e3d0d0149 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 901039bf-48e7-4d31-9120-c776b76df0d5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | f5ca10bb-f17f-4f90-8822-2261b77db530 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | f6da4f36-8928-4d5b-b6a7-e62e3c54cde9 | 05_Retrieve_req_res.json |
| 6 | Retrieve_NoApiKey | POST api/v2/FlightBooking/Retrieve | 401 | 7ce899da-69fa-4e71-b0f8-d452fcb1b4e5 | 06_Retrieve_NoApiKey_req_res.json |
| 7 | Retrieve_InvalidApiKey | POST api/v2/FlightBooking/Retrieve | 401 | 6bf517ea-07c6-429e-885b-c393d7d80570 | 07_Retrieve_InvalidApiKey_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8ALEHM / gdsPNR 8AKQJO
- cleanup 8ALEHM: void 200 cid 63da86f1-d748-400f-b2b9-f3663cb5c239; after: no tickets (retrieve 409) => VOIDED
