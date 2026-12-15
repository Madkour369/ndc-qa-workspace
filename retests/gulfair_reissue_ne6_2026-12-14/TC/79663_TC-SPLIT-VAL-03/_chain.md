# 79663_TC-SPLIT-VAL-03 - TC-SPLIT-VAL-03 - A paxId that is not a passenger of the order is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SFUJKV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A paxId that is not a passenger of the order is rejected with 409 (HTTP 409, no 5xx) (GF-BUG-22) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["ADTPax-000000000"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1772 | 0df04d5f-2d91-43a4-a250-afd2ee80ae56 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5157 | fde216ff-0020-47ba-9d86-fed95597a046 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 228 | c90c12af-ea70-46cd-96a4-0b55550a9c60 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45494 | 71262c5a-4f7e-4e63-ab42-6cf6f6210111 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10737 | 9bc296d9-b451-4b80-a179-234d3e98eec3 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-03 | POST api/v2/Reissue/Reshop | 200 | 11272 | c309d31f-83af-4d14-a0c5-36f966f6b9dd | 06_Reshop_VAL-03_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFUJKV / gdsPNR "" (Book, UAE); tickets GF-722137053085(Booked), GF-722137053086(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup SFUJKV: Void 200 cid 243343cd-8a9d-4bda-8b42-43d1036d177b ["722137053085:Voided","722137053086:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
