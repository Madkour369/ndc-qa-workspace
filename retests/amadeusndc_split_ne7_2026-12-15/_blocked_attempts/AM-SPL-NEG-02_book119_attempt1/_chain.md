# AM-SPL-NEG-02 - Empty passengerIds array is rejected

- Run: 2026-12-15T14:12:36.209Z -> 2026-12-15T14:12:48.096Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1112 | 4c26edf2-152b-486c-a60d-dacb5414562b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1084 | 9637294c-5959-4fc0-83a1-66c4510cbefe | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 139 | 39173fe8-2844-43aa-8379-cbf28bca7e2e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9529 | 809fcce8-1ff6-4cd4-863c-7f233567c66d | 04_Book_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
