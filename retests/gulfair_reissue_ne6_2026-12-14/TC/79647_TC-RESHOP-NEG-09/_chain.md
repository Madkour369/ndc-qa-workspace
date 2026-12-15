# 79647_TC-RESHOP-NEG-09 - TC-RESHOP-NEG-09 - Reissuing only the infant of an ADT and INF booking is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-09; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: INF count must be less than or equal to ADT count.
- PNRs: OPGTRR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Reissuing only the infant of an ADT and INF booking is rejected (4xx) (GF-BUG-09) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2286 | 3c6cb3e3-7b44-4a31-bb6b-09c6aaef0b7e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5290 | 3735a33e-e1f3-47fc-ab14-e7ca82c8fbbc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 222 | b36f3db1-293a-46eb-b008-b88a8da4f8f4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42998 | 613d763f-5cde-49e8-b1f6-1e58ccf40dcd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12183 | 355886c1-36a6-4dc3-ac4d-5c05f4d4982d | 05_Retrieve_req_res.json |
| 6 | Reshop_INF1 | POST api/v2/Reissue/Reshop | 400 | 136 | dcda8578-6d2c-4562-9222-a826392abd1a | 06_Reshop_INF1_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGTRR / gdsPNR "" (Book, UAE); tickets GF-722137053089(Booked), GF-722137053090(Booked)
- cleanup OPGTRR: Void 200 cid a24dadb2-9a01-466c-8168-8b2bd905ea88 ["722137053089:Voided","722137053090:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
