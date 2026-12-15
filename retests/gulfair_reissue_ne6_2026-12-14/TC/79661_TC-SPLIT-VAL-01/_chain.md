# 79661_TC-SPLIT-VAL-01 - TC-SPLIT-VAL-01 - count greater than the number of paxIds is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SAEMYS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | count greater than the number of paxIds is rejected (4xx, no 5xx) | FAIL | HTTP 200; 20 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1512 | c01ee792-9b39-4691-a3a6-10193e8eb3dd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5318 | 1d42c9b4-6cbe-424a-8d9d-3ab64d72e7b2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 213 | 41551012-ea56-472d-852b-b16ca572901a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46788 | 15e1929c-702d-432a-b7a9-3bb24218b3e7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12735 | 70e50297-0cf1-419f-8bfa-a4ede045534d | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-01 | POST api/v2/Reissue/Reshop | 200 | 12992 | 3cc7e161-4b0a-4a31-87bd-0449c7709343 | 06_Reshop_VAL-01_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAEMYS / gdsPNR "" (Book, UAE); tickets GF-722137053169(Booked), GF-722137053170(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup SAEMYS: Void 200 cid 5d2e2438-f4aa-422b-8ac8-1e0aa7332c21 ["722137053169:Voided","722137053170:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
