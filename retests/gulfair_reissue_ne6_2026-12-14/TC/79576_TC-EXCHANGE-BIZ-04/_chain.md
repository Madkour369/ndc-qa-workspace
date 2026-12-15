# 79576_TC-EXCHANGE-BIZ-04 - TC-EXCHANGE-BIZ-04 - Exchange amount for a 2 ADT + 1 CHD booking equals the per-passenger amounts times the count

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYAKCQ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Business Rule | sum(paxTotal x quantity) = priceDetails.totalAmount | PASS | HTTP 200; lines ADTxundefined=920, ADTxundefined=920, CHDxundefined=820; sum 2660 vs total 2660 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1500 | be77aa25-c08a-4e7e-8ca8-20be86d1858d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5277 | 658ee31d-389c-4260-b9f6-cae6464d4c19 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | cc1bb86e-f07a-48bb-99f1-1ea692b49229 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46082 | 512c56e6-9520-4e59-b90a-7fa1f05d8af3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10683 | 5a3c835d-3c43-45a8-a747-06ec56d1771e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10445 | fe2a7d6e-59d2-4b12-927e-bcff75e185de | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13060 | a08ee954-8888-484a-905a-dc94a1574ade | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9882 | 70880356-aef4-4cc8-90b6-ba47de7b033c | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 37667 | 78e30439-8ee5-4a2b-be20-edfd6d0f5ba4 | 09_Exchange_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYAKCQ / gdsPNR "" (Book, UAE); tickets GF-722137052567(Booked), GF-722137052568(Booked), GF-722137052569(Booked)
- cleanup OYAKCQ: first Void 409 (cid 1a1015ce-4f32-426e-85ee-af152049eb3d), retry after 20 s 409 (cid 6ab55bf9-52f3-4025-9924-d7aa83a9dc7f)
- cleanup OYAKCQ: Void 409 cid 6ab55bf9-52f3-4025-9924-d7aa83a9dc7f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
