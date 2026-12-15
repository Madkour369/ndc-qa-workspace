# AM-SPL-NEG-15 - Split of booking A with booking B's bookingToken is rejected

- Run: 2026-12-15T14:47:47.289Z -> 2026-12-15T14:48:00.116Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split identifiers; type: Negative
- **Verdict: BLOCKED**
- A_Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 3527 | 60633958-ab2c-4579-9d41-51aff71b8f77 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 806 | 4493d7e7-8f08-4608-8c2c-b0bf3f53dce8 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | 56b74cad-5369-4763-9e6b-f9cd2633df06 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 409 | 8272 | b598c62a-03bc-4693-9011-18ee25c6ad25 | 04_A_Book_req_res.json |

## Observations

- A_offer 23141.6 EGP canBeHeld true: SM475 CAI-JED 2027-02-23T06:05:00
