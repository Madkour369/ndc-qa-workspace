# 79657_TC-SPLIT-POS-02 - TC-SPLIT-POS-02 - A split Reshop with paxIds for one of two adults returns offers for one adult

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2
- PNRs: RQIEVI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1442 | a026c158-c41e-4f80-9bb1-2c2e920663a7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4979 | 76869362-f651-40f6-8074-fc8e553c03c9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 388deed5-1794-4660-9e3d-8e3c3593c1db | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39651 | cf7e03be-f0f2-4aaa-9ade-116ea4377b2e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11305 | 9b318930-23a7-4cce-a170-f04aca748976 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10646 | 7da28c8b-5ffd-4d41-94d6-2202acd65ded | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11112 | c8e8f611-e53d-418a-acc2-82d3087af198 | 07_Reshop_Split_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RQIEVI / gdsPNR "" (Book, UAE); tickets GF-722137053492(Booked), GF-722137053493(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup RQIEVI: Void 200 cid d7e77da2-7126-403c-9441-a2c9b458df1e ["722137053492:Voided","722137053493:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
