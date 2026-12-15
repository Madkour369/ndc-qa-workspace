# 79699_TC-SPLIT-NEG-10 - TC-SPLIT-NEG-10 - A partial split on a supplier with isSplitSupported = false is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-10; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYDFDU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A partial split on a supplier with isSplitSupported = false is rejected with 409 (HTTP 409, no 5xx) (GF-BUG-22) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1965 | 4291b747-41b2-4639-a6e4-e432262a0ade | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5816 | 66265287-beb9-4f7d-a004-46e65dc25c1c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 963617e6-50a8-4632-b38f-8849d1907868 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43470 | 2722a9dc-825d-4c41-b6b0-237262e72347 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10234 | e91b8650-f6bf-4219-a324-7b1dda5dc29c | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-10 | POST api/v2/Reissue/Reshop | 200 | 11927 | 8404d266-eff8-4e03-8fb8-4fb110847d1d | 06_Reshop_NEG-10_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDFDU / gdsPNR "" (Book, UAE); tickets GF-722137053194(Booked), GF-722137053195(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup OYDFDU: Void 200 cid bddbbce6-5cf0-463e-aaaa-066febb00812 ["722137053194:Voided","722137053195:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
