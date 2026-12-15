# 79662_TC-SPLIT-VAL-02 - TC-SPLIT-VAL-02 - count smaller than the number of paxIds is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OZVAAU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | count smaller than the number of paxIds is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1","PAX2"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1705 | e2a9c83c-08b8-48d8-8de3-52c359cc283d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5748 | 20c53478-9be3-4855-b685-c7d144de9228 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 333 | adc8ff21-fc5e-45f0-858d-36c00a99a906 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44433 | 46d9f552-53db-4dfe-b098-725b83a06f1d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12200 | 99739340-53c6-4cda-8714-0e12753039c1 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-02 | POST api/v2/Reissue/Reshop | 200 | 12043 | fda93e75-43ae-4591-a1b3-6943058c3fe6 | 06_Reshop_VAL-02_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZVAAU / gdsPNR "" (Book, UAE); tickets GF-722137053078(Booked), GF-722137053079(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup OZVAAU: Void 200 cid 25b24159-8c0f-4b54-b740-e98d7550d68c ["722137053078:Voided","722137053079:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
