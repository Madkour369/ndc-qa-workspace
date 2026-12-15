# 79645_TC-RESHOP-NEG-05 - TC-RESHOP-NEG-05 - Passengers with fewer adults than the booking is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-05; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RYPKMI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with fewer adults than the booking is rejected (4xx) (GF-BUG-09) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1227 | 08de6fcb-3c5f-438c-8d45-d13b82706e20 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5232 | f177059d-6264-40a0-ba71-7c15deb5700f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | bc27b1c0-daa2-4fcb-9ee6-786a0de60ce1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39058 | 5f4fbe9f-f082-4a44-9499-b1606307479e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12468 | 20599a56-2655-4773-8740-20e90a439c94 | 05_Retrieve_req_res.json |
| 6 | Reshop_ADT1 | POST api/v2/Reissue/Reshop | 200 | 10120 | 52271608-ac14-47fd-a40a-36101a5f0614 | 06_Reshop_ADT1_req_res.json |

## Observations

- offer 1932 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYPKMI / gdsPNR "" (Book, KSA); tickets GF-722137053897(Booked), GF-722137053898(Booked)
- cleanup RYPKMI: Void 200 cid 473e04c5-87e8-4cbd-bfac-56ed18d0302e ["722137053897:Voided","722137053898:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
