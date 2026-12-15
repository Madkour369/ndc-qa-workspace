# 79513_TC-RETRIEVE-BIZ-01 - TC-RETRIEVE-BIZ-01 - ticketStatus of the new tickets after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SAENAX (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | new tickets present with an issued status (not Voided/Exchanged) | PASS | new 722137052296: Booked |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1526 | 3c6fe854-6f43-4771-bf85-99dda55a9e75 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5012 | 1be38654-bb58-4cb9-8806-f596fa0c047c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 154 | f89b8ac7-437a-45ad-a3a9-7f5c0f4a5a8c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38547 | 65222b74-23e6-4559-8b42-9e1fa53fcdfe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10228 | db9dcfbc-7808-43ae-8d80-97ea64c89769 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10007 | e9cbb497-d255-40ac-a0b7-48661e0fc358 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10695 | 4ee8a060-9518-4535-b438-2afd38201e3b | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7870 | 83f890b4-7739-4eb5-9451-9d156c81672d | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31287 | f443543b-9a4f-47ee-bdfe-99801d5ae7d8 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8973 | 25eb61dc-6e6a-4993-b91e-7b44bbac5676 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAENAX / gdsPNR "" (Book, UAE); tickets GF-722137052401(Booked)
- cleanup SAENAX: first Void 409 (cid 1aacd3d1-b41c-48d2-8bc5-333013066e31), retry after 20 s 409 (cid bed82b50-43ea-4126-9878-d561c1e0fbc9)
- cleanup SAENAX: Void 409 cid bed82b50-43ea-4126-9878-d561c1e0fbc9 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
