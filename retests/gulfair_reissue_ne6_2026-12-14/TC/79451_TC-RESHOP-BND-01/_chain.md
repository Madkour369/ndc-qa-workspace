# 79451_TC-RESHOP-BND-01 - TC-RESHOP-BND-01 - An empty searchCriteria array is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SearchCriteria: SearchCriteria must contain at least one journey.
- PNRs: OXDPHK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | An empty searchCriteria array is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1587 | d0ca0fab-bfea-49ad-9d7d-be56ffd05786 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5310 | e6899ae3-d079-4416-ad99-92693bbef139 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 7f5bafc3-9a93-4f66-8c15-832f0d177ffe | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40213 | 21b31d53-d5e9-4985-9137-bc048523d373 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9352 | 71f66b46-5239-4500-87b8-759adbc0592f | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-01 | POST api/v2/Reissue/Reshop | 400 | 125 | 8ff80249-8be0-4fc7-a23e-e5a0e0eda674 | 06_Reshop_BND-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXDPHK / gdsPNR "" (Book, UAE); tickets GF-722137052351(Booked)
- cleanup OXDPHK: Void 200 cid ac328b33-df82-4381-b1f8-7f4d9edd87d7 ["722137052351:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
