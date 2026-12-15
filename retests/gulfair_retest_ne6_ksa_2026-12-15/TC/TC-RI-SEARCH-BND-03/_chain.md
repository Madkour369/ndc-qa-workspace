# TC-RI-SEARCH-BND-03 - TC-RI-SEARCH-BND-03 - An infant who turns 2 before the new travel date is rejected or re-typed as a child

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Boundary; #66441 test cases: TC-RI-SEARCH-BND-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RULFBI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | infant aged 2 on D+37: Reshop rejected, or offers price the passenger as CHD | FAIL | HTTP 200; offer passenger types ADT,INF |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1420 | b128a016-8da9-4f81-9825-76eae0dfb5c7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5343 | e2afb05d-be64-4f73-8b99-b4b4119cff75 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 170 | 8ef76c09-1610-4ae3-a1bb-b61c3e983a51 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44098 | 5c24a627-57ba-464c-b822-16f48a196c56 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10739 | 20666cca-26e4-45fe-a0f9-34657371dcbd | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13006 | adcb6126-2b3b-4032-bb52-a44874178998 | 06_Reshop_req_res.json |

## Observations

- offer 1066 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RULFBI / gdsPNR "" (Book, KSA); tickets GF-722137054034(Booked), GF-722137054035(Booked)
- DOBs sent: {"INF":"2025-01-17T00:00:00"}; booked D+30 2027-01-14, new date D+37 2027-01-21
- cleanup RULFBI: Void 200 cid badd72af-6b26-4b6f-a5ce-b6d3d1e80acd ["722137054034:Voided","722137054035:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
