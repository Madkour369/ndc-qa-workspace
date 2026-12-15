# 79511_TC-REISSUE-BIZ-07 - TC-REISSUE-BIZ-07 - A lower new fare is handled (residual value)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYSUDN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | lower fare: no negative payable, baseDifference not negative (no refund in reissue) | PASS | booked 1060, new 0; modifyPrice base 0 tax 0 pay 0 |
| 2 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052294(Booked) |
| 3 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052395 / exchange 722137052294 |
| 4 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 5 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052294 / exchange 722137052294 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1335 | 4d13a20a-0e7a-4782-8042-bc5bcd57a8e9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5118 | 455de2c2-f9f9-497a-8735-759ecb2db9db | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 9b32bc09-7582-40c8-bb12-c61527c86501 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40360 | 0b82f989-726a-44c9-af68-95af953693f3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9986 | 77569989-d76d-4594-ab88-ef9ab5e658fa | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9046 | d721607e-e51e-4d60-8c4d-7b01a6446283 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9457 | 63d12d4a-775a-450a-8508-1c67b850bde0 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9184 | 492c0d4a-9b62-4b16-89cf-e3354ef49114 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32836 | 50a8a996-8871-4ef4-9924-d4bd9215d0a8 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8729 | 2b91380a-c428-40ae-8db1-27dda04d4697 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYSUDN / gdsPNR "" (Book, UAE); tickets GF-722137052395(Booked)
- cleanup OYSUDN: first Void 409 (cid adb52e2c-8244-45b1-84e5-f5e8bbc06302), retry after 20 s 409 (cid a19de9f4-0863-45c7-8132-43d56c2aed66)
- cleanup OYSUDN: Void 409 cid a19de9f4-0863-45c7-8132-43d56c2aed66 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
