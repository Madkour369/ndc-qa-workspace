# 79702_TC-SPLIT-BND-02 - TC-SPLIT-BND-02 - Splitting one adult from a nine-passenger booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-SPLIT-BND-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 8 offers priced for ADTx9 | HTTP 200; selected PAX9; tickets before {"PAX1":"722137053091","PAX2":"722137053092","PAX3":"722137053093","PAX4":"722137053094","PAX5":"722
- PNRs: SHMSVS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 8 offers priced for ADTx9 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx9 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX9; tickets before {"PAX1":"722137053091","PAX2":"722137053092","PAX3":"722137053093","PAX4":"722137053094","PAX5":"722137053095","PAX6":"722137053096","PAX7":"722137053097","PAX8":"722137053098","PAX9":"722137053099"} after {"PAX1":"722137053306","PAX2":"722137053229","PAX3":"722137053307","PAX4":"722137053230","PAX5":"722137053308","PAX6":"722137053231","PAX7":"722137053309","PAX8":"722137053232","PAX9":"722137053310"}; reissued PAX1,PAX2,PAX3,PAX4,PAX5,PAX6,PAX7,PAX8,PAX9; Exchange pnr SHMSVS (parent SHMSVS); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SHMSVS; parent SHMSVS; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2082 | fb820a20-0421-4769-bd96-2d1c4ac029df | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5052 | 14cbe30e-cf1d-4354-904a-617e8219610f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 7e0ebdc8-6e24-49ad-94cf-9659fc7c9a54 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 57047 | ed911e8e-5908-4777-ae49-77f9713c6740 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 15100 | 91c6c9f3-7b56-43da-bd17-71b79c9c6ac7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 16170 | e2df47eb-538e-4e71-b84f-ac7b705d0c16 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 409 | 14050 | 9f7bb357-f88e-4457-a4ae-db0658ca46a2 | 07_Reshop_Split_req_res.json |
| 8 | Retrieve_BeforeSplit_D44 | POST api/v2/FlightBooking/Retrieve | 200 | 15099 | c24e9348-518a-48e3-b86c-113f2f68948d | 08_Retrieve_BeforeSplit_D44_req_res.json |
| 9 | Reshop_Split_D44 | POST api/v2/Reissue/Reshop | 200 | 16288 | 7e2accc4-0be8-40d9-97c6-e8b223bf4a8a | 09_Reshop_Split_D44_req_res.json |
| 10 | Reprice_Split_D44 | POST api/v2/Reissue/Reprice | 200 | 13864 | bfd2399b-ef31-43fa-a828-d73bae72ec35 | 10_Reprice_Split_D44_req_res.json |
| 11 | Exchange_Split_D44 | POST api/v2/Reissue/Exchange | 200 | 60222 | f43f1875-ab44-4a3a-8e80-81d81a149df4 | 11_Exchange_Split_D44_req_res.json |
| 12 | Retrieve_AfterSplit_D44 | POST api/v2/FlightBooking/Retrieve | 200 | 13199 | 92851f83-8830-4708-a841-af211af5f01c | 12_Retrieve_AfterSplit_D44_req_res.json |

## Observations

- offer 8280 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHMSVS / gdsPNR "" (Book, UAE); tickets GF-722137053091(Booked), GF-722137053092(Booked), GF-722137053093(Booked), GF-722137053094(Booked), GF-722137053095(Booked), GF-722137053096(Booked), GF-722137053097(Booked), GF-722137053098(Booked), GF-722137053099(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"},{"id":"PAX4","type":"ADT"},{"id":"PAX5","type":"ADT"},{"id":"PAX6","type":"ADT"},{"id":"PAX7","type":"ADT"},{"id":"PAX8","type":"ADT"},{"id":"PAX9","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX9"]}]
- D+37 Reshop: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Offers are not available; retrying D+44
- cleanup SHMSVS: first Void 409 (cid 13ee4fbd-7f45-4f6d-ba52-21222886f42d), retry after 20 s 409 (cid 5f8df183-91b1-457b-9941-e5bd78aa2d83)
- cleanup SHMSVS: Void 409 cid 5f8df183-91b1-457b-9941-e5bd78aa2d83 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
