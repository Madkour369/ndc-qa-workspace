# 79506_TC-REISSUE-BIZ-03 - TC-REISSUE-BIZ-03 - The supplier change fee or penalty is returned in the reissue pricing

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-03; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- HTTP 200
- PNRs: ROGDYG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | penalty returned and equal to the fare-rule fee 263 | FAIL | booked ECONOMY SMART; reshop penalty 0; reprice penalty 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1572 | bf7bac34-e83a-4066-a6bf-29948a026b87 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5544 | fa77f9f0-2bfa-4b6b-869f-8e7e5d865c83 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 333 | af931636-b890-4344-acef-ba097e846afc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39876 | a60da048-885d-47cb-9f6d-4b9dd7dff4b6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10498 | 43e3348d-f1b5-496f-9d56-be26bef4064c | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10549 | 3ae665c4-88fa-4b4b-9285-a66dc924ca40 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9156 | e1d6fc89-9996-44d9-927d-b796d60affa6 | 07_Reprice_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROGDYG / gdsPNR "" (Book, KSA); tickets GF-722137054036(Booked)
- cleanup ROGDYG: Void 200 cid f714e676-8b07-4c72-a4e0-3a4836fd01d5 ["722137054036:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
