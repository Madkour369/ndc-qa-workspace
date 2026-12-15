# 79680_TC-SPLIT-BIZ-06 - TC-SPLIT-BIZ-06 - A child split together with one adult leaves the other adult on the parent PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-06; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2,CHDx1
- PNRs: SDMQZN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2,CHDx1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1902 | db6948c6-d1c4-4462-b0ac-fed95009cab9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5644 | 397c00a8-f344-4522-8946-24de275318d7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 2f7c9749-0c85-4451-951e-3edda0d898a9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 69320 | 0b256db8-0dad-4bb4-b350-0bb893fd3b1e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 19339 | bbf4a917-7547-4932-bcf4-03499b448c70 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 19016 | d3217cee-10cd-4fb8-a518-d5966c3c399b | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 17988 | 35d4d0d2-e04b-4dd9-a8d1-5ab05c6109cd | 07_Reshop_Split_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SDMQZN / gdsPNR "" (Book, UAE); tickets GF-722137052938(Booked), GF-722137052939(Booked), GF-722137052940(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"CHD"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]},{"passengerTypeCode":"CHD","count":1,"paxIds":["PAX3"]}]
- cleanup SDMQZN: Void 200 cid 44e9800b-b87d-44cd-a867-94e2b4dc4f75 ["722137052938:Voided","722137052939:Voided","722137052940:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
