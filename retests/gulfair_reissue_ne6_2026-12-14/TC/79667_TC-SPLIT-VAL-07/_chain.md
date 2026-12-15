# 79667_TC-SPLIT-VAL-07 - TC-SPLIT-VAL-07 - The same paxId listed under two passenger types is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYHQNS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | The same paxId listed under two passenger types is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2,CHDx1; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]},{"passengerTypeCode":"CHD","count":1,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1427 | 3e9ab93e-6763-4c39-8bdf-fa871329bf45 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5473 | 2c83845a-7b9c-420f-80a6-0bb5e464c571 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 185 | 34acc2c5-244c-4cbd-93c7-9a12e88387d0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44251 | f046d07c-c714-48a6-b1ae-0ab916308c87 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11339 | f61c84ee-f531-4fa2-8349-25908e81d4a7 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-07 | POST api/v2/Reissue/Reshop | 200 | 12095 | d3e2807d-9505-4b45-9707-a98f617123ff | 06_Reshop_VAL-07_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHQNS / gdsPNR "" (Book, UAE); tickets GF-722137053226(Booked), GF-722137053227(Booked), GF-722137053228(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"CHD"}]; infant link []
- cleanup OYHQNS: Void 200 cid 4df9b611-acb9-4ad4-a004-0705a1dad369 ["722137053226:Voided","722137053227:Voided","722137053228:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
