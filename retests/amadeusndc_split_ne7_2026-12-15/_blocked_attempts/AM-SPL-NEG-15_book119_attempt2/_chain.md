# AM-SPL-NEG-15 - Split of booking A with booking B's bookingToken is rejected

- Run: 2026-12-15T14:29:47.081Z -> 2026-12-15T14:29:58.818Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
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
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1806 | 2d29603f-7b93-4942-bd37-aca040bae381 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 728 | c086ee04-9416-4452-8d3b-4f499a6a77c6 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 188 | 4874fc8a-2519-4a00-8441-5c818ccb6a37 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 409 | 8981 | 5e09dd40-ef82-491a-8b0b-494d917060d0 | 04_A_Book_req_res.json |

## Observations

- A_offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
