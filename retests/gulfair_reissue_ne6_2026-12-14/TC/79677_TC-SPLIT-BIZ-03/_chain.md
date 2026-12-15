# 79677_TC-SPLIT-BIZ-03 - TC-SPLIT-BIZ-03 - Selecting an infant with the wrong adult is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SAJTHN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Selecting an infant with the wrong adult is rejected with 409 (HTTP 409, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2,INFx1; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]},{"passengerTypeCode":"INF","count":1,"paxIds":["PAX3"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2340 | f64c9a97-ce30-453d-9217-1f2afa4f7f1b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5517 | aa3bc405-01ec-4215-863d-9010334d1c33 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 214 | 8516b848-4d3d-43cc-819b-781b618fb2ec | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48808 | 433d648b-91bc-4121-8ba6-48078dfd54b8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11365 | 8db03acc-8010-4c45-be5c-3f949eb390e4 | 05_Retrieve_req_res.json |
| 6 | Reshop_BIZ-03 | POST api/v2/Reissue/Reshop | 200 | 12527 | b966acfc-661c-465a-97b6-bff53f7832f5 | 06_Reshop_BIZ-03_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAJTHN / gdsPNR "" (Book, UAE); tickets GF-722137053217(Booked), GF-722137053218(Booked), GF-722137053219(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"INF"}]; infant link [{"id":"PAX3","parent":"PAX1"}]
- cleanup SAJTHN: Void 200 cid 8a052932-dde6-4236-8814-063f6adbae60 ["722137053217:Voided","722137053218:Voided","722137053219:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
