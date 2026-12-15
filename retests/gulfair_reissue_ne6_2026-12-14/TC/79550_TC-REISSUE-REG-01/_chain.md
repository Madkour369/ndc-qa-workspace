# 79550_TC-REISSUE-REG-01 - TC-REISSUE-REG-01 - The V2 booking chain (Search, FareConfirm, AddPassengerDetails, Book, Retrieve) still works for Gulf Air

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-01; #66441 bug patterns: -
- **Verdict: PASS**
- SLDABL
- PNRs: SLDABL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Booking chain | Regression | all five calls HTTP 200, PNR and ticket issued | PASS | Search 200, FareConfirm 200, AddPassengerDetails 200, Book 200, Retrieve 200; tickets GF-722137052432(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1279 | a08a3648-9159-4a41-bf5e-112db9d12ef8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5043 | b0a661e5-c992-4525-a3b8-76ae3aa0ea42 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 237 | 1e04c0fb-bed7-44cb-a95f-f432632bbd7d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40869 | 1de5bd7e-ddf1-4fd5-96c7-6fa959caac37 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8863 | 6e141a94-7202-4e0c-b548-ed7b8eba2530 | 05_Retrieve_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLDABL / gdsPNR "" (Book, UAE); tickets GF-722137052432(Booked)
- cleanup SLDABL: Void 200 cid 14d7d759-0cac-4b93-a9fa-8c25574c5137 ["722137052432:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
