# TC-RI-SEARCH-BND-04 - TC-RI-SEARCH-BND-04 - A child who turns 12 before the new travel date is rejected or re-typed as an adult

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RI-SEARCH-BND-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYNWHG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | child aged 12 on D+37: Reshop rejected, or offers price the passenger as ADT | FAIL | HTTP 200; offer passenger types ADT,CHD |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1518 | 38d05bbe-1d7d-4e6a-8224-7e70f5026d8f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5422 | 1f9214a7-0f87-4179-a843-d43be56e1470 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 246 | da693774-dc53-4cdb-8b8a-df6fa900f4fc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43387 | f2783938-988e-43a8-8794-4048befcc002 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9851 | 7bf1f7a7-c1cf-402c-b117-caf9db703789 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10392 | 445de579-8eca-46f2-9321-af617475161c | 06_Reshop_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNWHG / gdsPNR "" (Book, UAE); tickets GF-722137052717(Booked), GF-722137052718(Booked)
- DOBs sent: {"CHD":"2015-01-16T00:00:00"}; booked D+30 2027-01-13, new date D+37 2027-01-20
- cleanup OYNWHG: Void 200 cid c17b8eef-6397-4059-bd44-4e0e560443dd ["722137052717:Voided","722137052718:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
