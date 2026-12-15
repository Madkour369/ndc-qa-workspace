# 79641_TC-REISSUE-BIZ-02 - TC-REISSUE-BIZ-02 - A reissue covers every passenger of the booking (no split)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHZZF (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052663(Booked), null-722137052751(Booked), null-722137052752(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052654,722137052655,722137052656 / exchange 722137052663,722137052751,722137052752 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052663,722137052751,722137052752 / exchange 722137052663,722137052751,722137052752 |
| 5 | Exchange | Business Rule | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:ADT,PAX3:INF; tickets before {"PAX1":"722137052654","PAX2":"722137052655","PAX3":"722137052656"} exchange null-722137052663(Booked), null-722137052751(Booked), null-722137052752(Booked) after {"PAX1":"722137052663","PAX2":"722137052751","PAX3":"722137052752"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1699 | 8c99fc1e-ffee-4d24-9619-2b9280d2a4ed | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5448 | f5b80ca8-38da-4be4-a7cf-c282c6bfdd52 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 221 | 3faa28d0-681d-4202-a47f-2d69222e1b34 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44840 | 99a3c92f-16b8-4e53-8679-9e532ce633b9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10975 | edebd7a4-f3db-4b68-933b-5fc6bf66cfd2 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11126 | 117c3ce3-cdb0-4d83-a696-ac01f87825d9 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12120 | 58e16d7a-23c3-4406-a226-a23da89d64bc | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9378 | ef13b8b8-e7f2-457a-a2f8-99312db448f1 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36318 | 72cafa04-6ceb-4d62-a35e-533e95141776 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8712 | ae172f4d-e16c-43ea-8e5c-8005414e02bf | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHZZF / gdsPNR "" (Book, UAE); tickets GF-722137052654(Booked), GF-722137052655(Booked), GF-722137052656(Booked)
- cleanup OYHZZF: first Void 409 (cid 8e8a4f30-981b-4fd7-a182-4beec34f6c7d), retry after 20 s 409 (cid bf8c4472-fe67-4b93-992d-6afb30523155)
- cleanup OYHZZF: Void 409 cid bf8c4472-fe67-4b93-992d-6afb30523155 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
