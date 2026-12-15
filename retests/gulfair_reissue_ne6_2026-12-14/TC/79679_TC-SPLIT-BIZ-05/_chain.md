# 79679_TC-SPLIT-BIZ-05 - TC-SPLIT-BIZ-05 - Whether a child can be split from the adult

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-05; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx1,CHDx1
- PNRs: OXCXZK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx1,CHDx1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1408 | 363a2b45-861a-4d7a-9b6a-d16ddd73b789 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5465 | 42e1ec0c-104a-4efd-b412-150599233698 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | 771c3776-0d77-4591-9f02-8c9464c594ad | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42737 | 609c2ab5-1404-4c9d-b990-ec089ae5c9ce | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9801 | 4e4b36fa-df7d-4a5b-bdfa-f2331a5948ef | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10780 | 7c41a2c9-fd68-4a0b-9f5b-f233615efa09 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11486 | 9fe70de5-2f91-49e2-aeeb-9da5b52765ca | 07_Reshop_Split_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXCXZK / gdsPNR "" (Book, UAE); tickets GF-722137052808(Booked), GF-722137052809(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"CHD"}]; infant link []; selection [{"passengerTypeCode":"CHD","count":1,"paxIds":["PAX2"]}]
- cleanup OXCXZK: Void 200 cid b0f742f0-9c10-4108-add0-3825f4f63978 ["722137052808:Voided","722137052809:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
