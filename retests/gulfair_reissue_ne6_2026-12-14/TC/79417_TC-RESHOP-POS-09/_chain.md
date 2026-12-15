# 79417_TC-RESHOP-POS-09 - TC-RESHOP-POS-09 - Booking with 2 ADT is reshopped when passengers lists the same types and counts

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-09; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPZOSH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1309 | 1c3a4e36-ac30-4ba5-b0b9-5aad101e9634 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5048 | d2e13311-6d40-4949-9df8-0c85450f2f44 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 257 | 82dbb487-ceb8-43ef-a1dd-bebaacea9e29 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45384 | b5e57c42-f3c8-4888-8626-dbc0b4c449d3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10701 | fad4e158-7e14-48f1-a62c-95e94a296e5b | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10635 | 59ffdd1d-a088-430e-a080-7e80e11eca79 | 06_Reshop_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPZOSH / gdsPNR "" (Book, UAE); tickets GF-722137052333(Booked), GF-722137052334(Booked)
- cleanup OPZOSH: Void 200 cid 425b7eaf-f431-468b-8201-ca6265438984 ["722137052333:Voided","722137052334:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
