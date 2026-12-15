# 79686_TC-SPLIT-POS-04 - TC-SPLIT-POS-04 - A split Exchange returns the new PNR in pnr and the parent PNR in originalPnr

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Positive; #66441 test cases: TC-SPLIT-POS-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053871","PAX2":"722137053872"} after {"PAX1":"722137053875","PAX2":"722137054033"}; r
- PNRs: PALXHU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053871","PAX2":"722137053872"} after {"PAX1":"722137053875","PAX2":"722137054033"}; reissued PAX1,PAX2; Exchange pnr PALXHU (parent PALXHU); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr PALXHU; parent PALXHU; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2710 | 5b36be51-5118-485e-acb9-b9765d206a23 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 9748 | 0fc7dc76-7788-4eb0-a78b-7c92a3d9b815 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1200 | 314770de-71c3-4f55-a4d0-bd753688e2be | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 52227 | 0d814a5f-67b7-48ac-b7d6-8cc88412b9e9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12325 | 33eed281-992b-4a6f-bcda-927fc730073f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12462 | c0321a90-77d2-4649-9437-8aa36a81f26e | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 13232 | 838fde99-3932-4d53-a3cf-8755fb92f5a2 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 8839 | d2e70203-b459-47b6-898d-b223901d90c2 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 40433 | 6f6dfe55-1a29-417e-abff-4fc2b72c011c | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11358 | 300903de-b36d-498d-8b03-114a98752aa1 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1932 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PALXHU / gdsPNR "" (Book, KSA); tickets GF-722137053871(Booked), GF-722137053872(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup PALXHU: first Void 409 (cid f5fc4f9e-b8f7-4b5f-af40-8dd033b54adf), retry after 20 s 409 (cid 96a58532-691b-4243-8e2c-6e45f43269dc)
- cleanup PALXHU: Void 409 cid 96a58532-691b-4243-8e2c-6e45f43269dc ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
