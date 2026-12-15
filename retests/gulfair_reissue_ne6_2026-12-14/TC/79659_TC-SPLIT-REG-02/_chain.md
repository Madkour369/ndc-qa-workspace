# 79659_TC-SPLIT-REG-02 - TC-SPLIT-REG-02 - A Reshop without paxIds still reissues every passenger on the same PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-SPLIT-REG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPEAZC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Reshop accepted (HTTP 200 with offers) | PASS | HTTP 200; 20 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2}] |
| 2 | Exchange | Regression | every passenger reissued on the same PNR | PASS | HTTP 200; pnr OPEAZC; before {"PAX1":"722137052699","PAX2":"722137052700"} after {"PAX1":"722137052807","PAX2":"722137052904"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1282 | 605dde69-c95b-4f24-8da2-947f666bf793 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5502 | 31df442c-9706-4525-95c8-282878710503 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | f3a32522-6af7-4776-bdee-2dca2e202db6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41548 | bb26b76f-13a6-412a-ad06-694b5f114473 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11896 | e7c91aa7-168b-4d8e-880f-862afe942085 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeNoPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 11350 | 429f60fa-f18d-4629-9f4c-97dca11e110d | 06_Retrieve_BeforeNoPaxIds_req_res.json |
| 7 | Reshop_NoPaxIds | POST api/v2/Reissue/Reshop | 200 | 11604 | b45d1507-8d67-4cc6-8f3b-2e3e57c210aa | 07_Reshop_NoPaxIds_req_res.json |
| 8 | Reprice_NoPaxIds | POST api/v2/Reissue/Reprice | 200 | 8806 | adbf2a5f-2540-42c6-9a14-0db5e63d1ce4 | 08_Reprice_NoPaxIds_req_res.json |
| 9 | Exchange_NoPaxIds | POST api/v2/Reissue/Exchange | 200 | 33601 | 0983a3b4-ba18-4685-902f-d1da3f3edf67 | 09_Exchange_NoPaxIds_req_res.json |
| 10 | Retrieve_AfterNoPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 8808 | b98ac53b-a389-48ec-a01f-5eeefc5cc677 | 10_Retrieve_AfterNoPaxIds_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPEAZC / gdsPNR "" (Book, UAE); tickets GF-722137052699(Booked), GF-722137052700(Booked)
- cleanup OPEAZC: first Void 409 (cid 678f94f2-20db-4bb1-a747-d4cf695535e1), retry after 20 s 409 (cid db45348c-5074-465d-9176-c4f685e99ca3)
- cleanup OPEAZC: Void 409 cid db45348c-5074-465d-9176-c4f685e99ca3 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
