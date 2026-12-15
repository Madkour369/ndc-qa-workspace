# 79577_TC-RETRIEVE-BIZ-03 - TC-RETRIEVE-BIZ-03 - Booking price after Exchange equals the new fare of the reissued offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OZQFQD (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | Retrieve totalAmount = repriced offer totalAmount | FAIL | retrieve 920 / reprice 0 / original 920 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1721 | 2c3ed21e-1b36-4fac-ad8a-ffaa62f1fc6d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5085 | 974e100c-0713-4b0c-9a57-fac93bab8895 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | fe5a0556-9fa5-4a0e-bfc3-8b9d82b2659b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41056 | a2397f15-9dc4-488d-b22a-1af634168886 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9874 | bd47f621-35fd-40c3-b188-e83c72bb131e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8462 | c43889ea-5e4e-4e9b-aa91-74af05bf2997 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10803 | 9d2fcf73-ad27-4289-8e49-9c449da743b1 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7859 | 856b4eaa-8b99-438e-9a21-f37f0252fcb6 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32073 | e4410513-188f-46a6-9810-b53e2a326218 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9026 | 062cfea2-679c-46a6-bba2-ea70a3f4ed9b | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZQFQD / gdsPNR "" (Book, UAE); tickets GF-722137052590(Booked)
- cleanup OZQFQD: first Void 409 (cid 36a00884-deda-489a-ba94-684cbf3a4ade), retry after 20 s 409 (cid 3e39a100-7eca-4661-a1bd-0063b802ed8f)
- cleanup OZQFQD: Void 409 cid 3e39a100-7eca-4661-a1bd-0063b802ed8f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
