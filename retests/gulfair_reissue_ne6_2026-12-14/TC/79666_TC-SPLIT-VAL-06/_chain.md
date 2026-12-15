# 79666_TC-SPLIT-VAL-06 - TC-SPLIT-VAL-06 - The same paxId listed twice is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYZKKA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | The same paxId listed twice is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx3; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1","PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3547 | 5621337d-1145-4849-b05f-af068eaf5dae | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7302 | f8bb698a-8f4e-4764-af65-a03dc4032be7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 1febbea7-63e7-4a12-9a4c-af123e9bdbbd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42212 | c0c2b802-c3fe-4d22-a508-29e54132e9fc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11572 | 3ae5a16e-ecec-4c5e-9939-8194e4137e9a | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-06 | POST api/v2/Reissue/Reshop | 200 | 11297 | 8cc8fd48-aeda-4af5-98b1-0e59ba4fd92f | 06_Reshop_VAL-06_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZKKA / gdsPNR "" (Book, UAE); tickets GF-722137053204(Booked), GF-722137053205(Booked), GF-722137053206(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []
- cleanup OYZKKA: Void 200 cid 9a7f4979-b49c-4c06-9928-e48c190cb35f ["722137053204:Voided","722137053205:Voided","722137053206:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
