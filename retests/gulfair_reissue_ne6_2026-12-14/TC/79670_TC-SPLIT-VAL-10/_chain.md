# 79670_TC-SPLIT-VAL-10 - TC-SPLIT-VAL-10 - A paxIds value that is not an array is rejected with 400

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-10; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYUUKM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A paxIds value that is not an array is rejected with 400 (HTTP 400, no 5xx) | FAIL | HTTP 200; 20 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":"PAX1"}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1671 | 222835a4-2073-48af-81b5-ec0cbe7abb7c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5847 | 5fe8071b-b91d-47f9-924d-03037ad7d169 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | d9f9b210-ee3e-4677-a5d2-7acf6443c0ec | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45808 | b339b9f7-a3e7-462c-a94f-830529b15319 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11969 | c7626f61-8a36-4377-aedb-98af0b22d069 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-10 | POST api/v2/Reissue/Reshop | 200 | 14398 | 55b193de-2f24-4cb0-86bc-7bda62a047b3 | 06_Reshop_VAL-10_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYUUKM / gdsPNR "" (Book, UAE); tickets GF-722137053157(Booked), GF-722137053158(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup OYUUKM: Void 200 cid 39177f85-1f61-4675-acb5-2fda6f4f60a0 ["722137053157:Voided","722137053158:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
