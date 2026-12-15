# TC-RI-SEARCH-BND-03 - TC-RI-SEARCH-BND-03 - An infant who turns 2 before the new travel date is rejected or re-typed as a child

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RI-SEARCH-BND-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OXXXWE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | infant aged 2 on D+37: Reshop rejected, or offers price the passenger as CHD | FAIL | HTTP 200; offer passenger types ADT,INF |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1492 | 36fce569-89e6-4936-b134-150e1ec7ecf2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5365 | e1ec9286-504a-4347-a030-34d2b6ee4acf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 0f2421b5-e246-4035-abf0-fcb19aa2f9a6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44797 | 9a8c7e79-74a8-4aeb-98e3-2e78f6afc809 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11666 | a2f52663-2294-43ec-b283-d6372ab4f3c0 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12790 | 51c32929-eb51-40e2-8e2c-062089e5528a | 06_Reshop_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXXXWE / gdsPNR "" (Book, UAE); tickets GF-722137052491(Booked), GF-722137052492(Booked)
- DOBs sent: {"INF":"2025-01-16T00:00:00"}; booked D+30 2027-01-13, new date D+37 2027-01-20
- cleanup OXXXWE: Void 200 cid 16ca4d68-8652-40d4-a811-5169549be068 ["722137052491:Voided","722137052492:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
