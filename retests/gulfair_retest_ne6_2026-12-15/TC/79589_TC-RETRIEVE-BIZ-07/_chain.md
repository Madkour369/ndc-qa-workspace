# 79589_TC-RETRIEVE-BIZ-07 - TC-RETRIEVE-BIZ-07 - baggageDetails and the fare family after Exchange are those of the new offer

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RWZXSJ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | fare family = repriced family | PASS | booked ECONOMY SMART; repriced ECONOMY FLEX; retrieve ECONOMY FLEX |
| 2 | Retrieve | Business Rule | baggageDetails = repriced offer baggage | FAIL | retrieve [] / reprice [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5745 | 145c10f1-407b-4f02-83a0-166a93cb5b57 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6287 | 451b68cf-971c-41e7-a83f-07321ece125d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 694 | 4859fc2a-6462-40de-96f3-4dc6b825d36f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49166 | 85d6894a-3e75-45ce-aa9c-b2dcf7a134ae | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10273 | 0b1bac14-15b5-43b0-b1ca-34b2438d2a57 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9766 | 10c923a4-1d6b-4f42-af1e-cc0e412ba78c | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10327 | f320f6be-4204-4e13-aa83-0add0dc88e3b | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8251 | 5686971c-f8c6-4a91-b038-b7d6be383c9d | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33638 | e8ac1f1e-0f48-41c8-8bf4-2dfadd7452a9 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11357 | fa31f908-d2bb-40e3-951f-64a9d08c004d | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RWZXSJ / gdsPNR "" (Book, UAE); tickets GF-722137053476(Booked)
- cleanup RWZXSJ: first Void 409 (cid 5f332829-0d7c-4caa-8951-6835a04bdedb), retry after 20 s 409 (cid 57f5617f-c92c-48d5-a49d-3855d8f36017)
- cleanup RWZXSJ: Void 409 cid 57f5617f-c92c-48d5-a49d-3855d8f36017 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
