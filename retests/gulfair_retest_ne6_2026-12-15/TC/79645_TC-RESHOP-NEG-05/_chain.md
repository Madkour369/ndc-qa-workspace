# 79645_TC-RESHOP-NEG-05 - TC-RESHOP-NEG-05 - Passengers with fewer adults than the booking is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-05; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RONXFA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with fewer adults than the booking is rejected (4xx) (GF-BUG-09) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1388 | 0af3d0f7-c291-48b6-b4c9-8d378c6b6b20 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5200 | 52408cfc-a275-439d-8eaf-e03e63660d98 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 6ee1715a-1d11-4ef6-b5aa-18bea314a830 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39166 | 928e4185-c613-4d39-b144-5db0935840f2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9456 | ae36e77d-ede4-42c7-9ac9-ac0095072815 | 05_Retrieve_req_res.json |
| 6 | Reshop_ADT1 | POST api/v2/Reissue/Reshop | 200 | 9600 | adffb794-d48c-4722-b252-b7cca68322bf | 06_Reshop_ADT1_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RONXFA / gdsPNR "" (Book, UAE); tickets GF-722137053703(Booked), GF-722137053704(Booked)
- cleanup RONXFA: Void 200 cid f88d40f9-dbcd-4448-9941-665d658b0f78 ["722137053703:Voided","722137053704:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
