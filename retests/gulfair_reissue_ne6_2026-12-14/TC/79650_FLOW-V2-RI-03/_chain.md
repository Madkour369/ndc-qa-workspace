# 79650_FLOW-V2-RI-03 - FLOW-V2-RI-03 - A date change completes for an ADT, CHD and INF booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: FLOW-V2-RI-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYTSIH (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053082(Booked), null-722137053192(Booked), null-722137053193(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137053071,722137053072,722137053073 / exchange 722137053082,722137053192,722137053193 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053082,722137053192,722137053193 / exchange 722137053082,722137053192,722137053193 |
| 5 | Exchange | Integration | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:CHD,PAX3:INF; tickets before {"PAX1":"722137053071","PAX2":"722137053072","PAX3":"722137053073"} exchange null-722137053082(Booked), null-722137053192(Booked), null-722137053193(Booked) after {"PAX1":"722137053082","PAX2":"722137053192","PAX3":"722137053193"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1806 | 29d54bf7-346c-4bfe-83b8-1ed9dcc03783 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5925 | cb7c36f6-1f85-4300-8a9c-7faec88ededb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 394 | 8fb6ab0e-4be1-4bc0-908b-a834b347852c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 51053 | 1c06cf09-cd83-4e9e-9c5a-2ec77501ed56 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11847 | 8584fa34-a9b3-436a-98ed-4fbf5bb61739 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12850 | fdd83ca3-e8e9-485d-aa3e-7cdf3d674815 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13676 | a9725465-93b9-4b82-9aaf-75511d4ceb7b | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10269 | 900d73c2-dd09-4a06-882a-34c22e7c41f7 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 44066 | 4af8932b-57ae-49fc-93cb-58a80e992bad | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11368 | 8502be2f-59ea-427d-938b-a54ce860be6a | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYTSIH / gdsPNR "" (Book, UAE); tickets GF-722137053071(Booked), GF-722137053072(Booked), GF-722137053073(Booked)
- cleanup OYTSIH: first Void 409 (cid 9b930b4a-3067-416e-892c-26eddc699e14), retry after 20 s 409 (cid ace3e32e-bd50-4b91-97a9-37ed4dfa1dab)
- cleanup OYTSIH: Void 409 cid ace3e32e-bd50-4b91-97a9-37ed4dfa1dab ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
