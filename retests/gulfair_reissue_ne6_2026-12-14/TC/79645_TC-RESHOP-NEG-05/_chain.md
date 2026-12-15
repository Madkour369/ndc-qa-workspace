# 79645_TC-RESHOP-NEG-05 - TC-RESHOP-NEG-05 - Passengers with fewer adults than the booking is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-05; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SDBPTG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with fewer adults than the booking is rejected (4xx) (GF-BUG-09) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1534 | 7bc36816-ef9c-42db-bc8f-5601b580f38d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5285 | 5c4f3a06-21f1-4ff3-8ad7-b0ce7c09f800 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | b18885e7-bef8-4eb8-ab65-a04f20d12123 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47602 | 2fc5bf6f-e1e5-4be3-bebf-aec5931d0fae | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12389 | 90ccab32-8dec-4669-a330-025e9f106775 | 05_Retrieve_req_res.json |
| 6 | Reshop_ADT1 | POST api/v2/Reissue/Reshop | 200 | 12006 | 8b55f5d8-c244-4964-a8ab-20161d4db225 | 06_Reshop_ADT1_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SDBPTG / gdsPNR "" (Book, UAE); tickets GF-722137053190(Booked), GF-722137053191(Booked)
- cleanup SDBPTG: Void 200 cid e4fc7da9-6ba6-429c-952e-ac3e08d6c71b ["722137053190:Voided","722137053191:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
