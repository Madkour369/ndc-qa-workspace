# 79660_TC-SPLIT-NEG-01 - TC-SPLIT-NEG-01 - A Reshop without paxIds and with fewer passengers than the booking is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SEVNKY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A Reshop without paxIds and with fewer passengers than the booking is rejected (4xx, no 5xx) (GF-BUG-09) | FAIL | HTTP 200; 20 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":1}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1694 | 8600d4ae-4cda-4f90-997d-a4cc9b61d77a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5161 | 0e67cc1e-ed58-4621-83b8-f818294e4d81 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 216 | 1bf3fc02-d6b0-4268-a3e1-7e2090c64b01 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49655 | 98b26e90-b00f-40fd-9376-c18c4846bed9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12153 | ff00b858-e234-4abf-bb47-f467a5d77e41 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-01 | POST api/v2/Reissue/Reshop | 200 | 11295 | ce11adc7-f107-4a17-ace6-58fa30a0b177 | 06_Reshop_NEG-01_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SEVNKY / gdsPNR "" (Book, UAE); tickets GF-722137053159(Booked), GF-722137053160(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup SEVNKY: Void 200 cid c48c6999-cc7c-4636-87ee-5e7984deb498 ["722137053159:Voided","722137053160:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
