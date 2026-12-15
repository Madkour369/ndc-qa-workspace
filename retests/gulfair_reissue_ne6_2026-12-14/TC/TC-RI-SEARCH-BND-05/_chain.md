# TC-RI-SEARCH-BND-05 - TC-RI-SEARCH-BND-05 - Passenger ages one day inside the INF and CHD limits on the new date keep their types

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RI-SEARCH-BND-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SEFGAD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | HTTP 200 with offers priced for ADT, CHD and INF | PASS | HTTP 200; types ADT,CHD,INF |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1657 | 087c4feb-69b3-411c-b3d8-aa9182f59da8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5647 | 39e1f916-f5a0-4bde-9ba2-4d5623416be2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 325 | 619b6b80-b8d4-4dc7-930f-b1a32e61a01f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45790 | 7da61f66-7dac-4ac3-98ea-257aff2c3dbf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12417 | 9db10a2a-4f87-4f88-8164-83f41c40be9e | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13719 | 4addef75-1887-45de-b591-460106157c91 | 06_Reshop_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SEFGAD / gdsPNR "" (Book, UAE); tickets GF-722137052494(Booked), GF-722137052495(Booked), GF-722137052496(Booked)
- DOBs {"INF":"2025-01-21T00:00:00","CHD":"2015-01-21T00:00:00"} (turn 2 / 12 the day after D+37)
- cleanup SEFGAD: Void 200 cid 7a0913ea-9aee-45d2-b514-1ddc2d9a2643 ["722137052494:Voided","722137052495:Voided","722137052496:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
