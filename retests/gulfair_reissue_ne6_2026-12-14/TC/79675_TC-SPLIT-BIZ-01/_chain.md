# 79675_TC-SPLIT-BIZ-01 - TC-SPLIT-BIZ-01 - Selecting an infant without its adult is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: INF count must be less than or equal to ADT count.
- PNRs: OYTCYT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Selecting an infant without its adult is rejected with 409 (HTTP 409, no 5xx) | FAIL | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count.; sent [{"passengerTypeCode":"INF","count":1,"paxIds":["PAX3"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1745 | 4a28a488-736f-4e0f-a037-1218d31c13b0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5419 | 4e705c3e-1244-4b47-a0bd-e6582f5960e5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | 0305f5e2-5b3f-4346-b0e6-13d3436410e5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 52641 | f88d6a71-1689-42c3-ab74-480b8d84a62b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12080 | 42e0686f-c4fa-4ff5-8abe-efeda93cb5bd | 05_Retrieve_req_res.json |
| 6 | Reshop_BIZ-01 | POST api/v2/Reissue/Reshop | 400 | 141 | cd09cb4f-a98e-41d2-bec4-46c1e9d43fc8 | 06_Reshop_BIZ-01_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYTCYT / gdsPNR "" (Book, UAE); tickets GF-722137053184(Booked), GF-722137053185(Booked), GF-722137053186(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"INF"}]; infant link [{"id":"PAX3","parent":"PAX1"}]
- cleanup OYTCYT: Void 200 cid 04c847f5-fc21-4502-94b6-bbd34423587e ["722137053184:Voided","722137053185:Voided","722137053186:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
