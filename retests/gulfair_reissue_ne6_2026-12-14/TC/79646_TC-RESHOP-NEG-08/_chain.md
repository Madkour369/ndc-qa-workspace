# 79646_TC-RESHOP-NEG-08 - TC-RESHOP-NEG-08 - Leaving the infant out of an ADT and INF booking is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-08; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYFJOP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Leaving the infant out of an ADT and INF booking is rejected (4xx) (GF-BUG-09) | FAIL | HTTP 200; 20 offers priced for ADTx1,INFx1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1638 | 526eaa33-cde2-411f-a484-65a29cc00715 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5656 | f45eaebb-b72a-4f30-b6e4-dd201e83658c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 172 | 23338c34-db25-4dac-bc24-c1882cb10e25 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46630 | fc6e6136-e54d-4177-9cdc-85b35ad9ff30 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11295 | d4ea9aaf-af49-491a-b3ce-97664941907c | 05_Retrieve_req_res.json |
| 6 | Reshop_ADT1 | POST api/v2/Reissue/Reshop | 200 | 11079 | 278ebeb5-fdbc-4e9f-bf80-be9de0b45031 | 06_Reshop_ADT1_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFJOP / gdsPNR "" (Book, UAE); tickets GF-722137053209(Booked), GF-722137053211(Booked)
- cleanup OYFJOP: Void 200 cid 7e17b3df-47b8-4a89-977e-298f70b79371 ["722137053209:Voided","722137053211:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
