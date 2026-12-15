# 79702_TC-SPLIT-BND-02 - TC-SPLIT-BND-02 - Splitting one adult from a nine-passenger booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-SPLIT-BND-02; #66441 bug patterns: -
- **Verdict: BLOCKED**
- A one-of-nine split cannot happen on Gulf Air: the partial selection was correctly rejected with 409 (no split support). Gulf Air Eligibility returns no isSplitSupported (supplier without split support); expected per TC-SPLIT-NEG-10: a partial paxIds selection is rejected with 409.
- PNRs: OYSDYX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1509 | f36be94f-21e8-420e-81cb-49bf7d2f961c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4861 | b889ea13-acec-4927-9d85-2aa78fa84edd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | 12c6e85b-8a4e-4caa-ae39-5cd3fcf545fd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 61441 | 64266ba4-6516-41c6-b805-fc170a0f7ec4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 18046 | 42ee0bdc-3238-4d82-84ac-f166c8235534 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 18842 | 1d076802-1afb-4544-8595-007cf24842bb | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 409 | 17183 | b965a10e-bd89-411f-be01-a4bb61ed73ef | 07_Reshop_Split_req_res.json |

## Observations

- offer 8280 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYSDYX / gdsPNR "" (Book, UAE); tickets GF-722137053141(Booked), GF-722137053142(Booked), GF-722137053143(Booked), GF-722137053144(Booked), GF-722137053145(Booked), GF-722137053146(Booked), GF-722137053147(Booked), GF-722137053148(Booked), GF-722137053149(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"},{"id":"PAX4","type":"ADT"},{"id":"PAX5","type":"ADT"},{"id":"PAX6","type":"ADT"},{"id":"PAX7","type":"ADT"},{"id":"PAX8","type":"ADT"},{"id":"PAX9","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX9"]}]
- cleanup OYSDYX: Void 200 cid ea2202c7-b1ce-4ba6-b1bb-5350b9dc5601 ["722137053141:Voided","722137053142:Voided","722137053143:Voided","722137053144:Voided","722137053145:Voided","722137053146:Voided","722137053147:Voided","722137053148:Voided","722137053149:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
