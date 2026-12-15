# 79657_TC-SPLIT-POS-02 - TC-SPLIT-POS-02 - A split Reshop with paxIds for one of two adults returns offers for one adult

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Positive; #66441 test cases: TC-SPLIT-POS-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2
- PNRs: PBYVKW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1261 | 402e572e-502f-45a6-8707-2c5e7a2ad056 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5822 | cd82afb5-53e2-4373-8c39-e80a2f3ff686 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | 721755b1-566f-4c26-b314-9c1cf619e54e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47333 | b5cf3993-1926-408f-afd2-5bec8708b464 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11507 | 573cbc7e-3a7d-4f56-b1bf-970dedd1abb5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11441 | 9bef65e3-4940-478d-9816-840a07a0cd96 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12559 | c195a1ea-ab03-4902-ac08-0dbc3fa581f3 | 07_Reshop_Split_req_res.json |

## Observations

- offer 1932 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBYVKW / gdsPNR "" (Book, KSA); tickets GF-722137053882(Booked), GF-722137053883(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup PBYVKW: Void 200 cid 19ca80cc-498b-4902-8905-5ccac895e8a1 ["722137053882:Voided","722137053883:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
