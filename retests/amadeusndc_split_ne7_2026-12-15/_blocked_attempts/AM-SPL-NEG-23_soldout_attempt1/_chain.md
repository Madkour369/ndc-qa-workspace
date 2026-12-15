# AM-SPL-NEG-23 - Split of an AmadeusNDC PNR with supplier GulfAir

- Run: 2026-12-15T14:10:56.708Z -> 2026-12-15T14:11:03.040Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split supplier; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-BYP-A0001 | The requested flight or class is no longer available. | 40517: GDS ERROR: UNABLE TO CREATE THE ORDER - NOT AVAILABLE AND WAITLIST IS CLOSED, NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE SM)
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2457 | 8945c800-78ef-4d7e-8ff9-c3ed71d18e52 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 741 | f9cc547d-c99e-4b2b-812a-f5d5486f8452 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 148 | a6a946eb-44e3-4721-8a74-f14f4af7e8f5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 2961 | 4201e4a8-2775-4df3-841f-28d6d8fdb2fb | 04_Book_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
