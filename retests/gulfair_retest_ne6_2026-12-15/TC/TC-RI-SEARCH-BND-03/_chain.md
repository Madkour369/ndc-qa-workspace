# TC-RI-SEARCH-BND-03 - TC-RI-SEARCH-BND-03 - An infant who turns 2 before the new travel date is rejected or re-typed as a child

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RI-SEARCH-BND-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBYAVZ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | infant aged 2 on D+37: Reshop rejected, or offers price the passenger as CHD | FAIL | HTTP 200; offer passenger types ADT,INF |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1317 | d4cc5616-1258-43d2-829c-d2d9419c732c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5205 | 19c52757-ba33-43ad-8819-736849038cf2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | a2a56884-9e5d-4f44-a641-304478b092ab | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42261 | f48d9671-8307-400c-9ce2-1b5eeefe8d09 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10541 | 238b74f0-c0d7-45b9-ab8a-60b160e25aed | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11762 | 893f165f-ce9e-46ad-bfd0-a2eeeadf422f | 06_Reshop_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBYAVZ / gdsPNR "" (Book, UAE); tickets GF-722137053483(Booked), GF-722137053484(Booked)
- DOBs sent: {"INF":"2025-01-17T00:00:00"}; booked D+30 2027-01-14, new date D+37 2027-01-21
- cleanup PBYAVZ: Void 200 cid 8d588570-b289-4274-828b-4de129c969c1 ["722137053483:Voided","722137053484:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
