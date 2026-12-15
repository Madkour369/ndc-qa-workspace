# 79483_TC-RESHOP-VAL-09 - TC-RESHOP-VAL-09 - A negative passenger count is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-09; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Passengers[0].Count: Passenger count must be between 1 and 9
- PNRs: OYISQE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A negative passenger count is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers[0].Count: Passenger count must be between 1 and 9 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1485 | d0c1afc3-8625-4b1e-a8e4-87ea03a6594b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5183 | 17ebf749-86e5-4a1c-a19d-ad7c07042f93 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | 56947ca6-9049-49a3-911b-97710c94fd17 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39520 | 41e54964-10f6-456f-81d1-3a04f8f01364 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9632 | 95833d12-5563-4dc4-9b09-0d2d9622584d | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-09 | POST api/v2/Reissue/Reshop | 400 | 124 | 36080710-cd01-4e5c-a470-64c793ee3879 | 06_Reshop_VAL-09_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYISQE / gdsPNR "" (Book, UAE); tickets GF-722137052383(Booked)
- cleanup OYISQE: Void 200 cid 949367d0-168d-4c90-9927-b753aa35e40f ["722137052383:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
