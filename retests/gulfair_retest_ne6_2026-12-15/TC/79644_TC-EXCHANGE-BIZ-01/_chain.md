# 79644_TC-EXCHANGE-BIZ-01 - TC-EXCHANGE-BIZ-01 - The infant ticket is reissued together with the adult ticket

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PAPHTZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 GF-722137053589(Booked), GF-722137053590(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137053478,722137053479 / exchange 722137053589,722137053590 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053589,722137053590 / exchange 722137053589,722137053590 |
| 5 | Exchange | Business Rule | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:INF; tickets before {"PAX1":"722137053478","PAX2":"722137053479"} exchange GF-722137053589(Booked), GF-722137053590(Booked) after {"PAX1":"722137053589","PAX2":"722137053590"} |
| 6 | Retrieve | Business Rule | infant still linked to its adult after Exchange (GF-BUG-18) | FAIL | before [{"id":"PAX2","parent":"PAX1"}] / after [{"id":"PAX2","parent":null}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7620 | 93849757-ea4a-4614-ae29-655856a84823 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5583 | 841ddad4-16e1-4314-b2f3-edb7841fca4d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 578 | 02829181-fd3c-4556-ba37-e77e195a1629 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 50381 | 856e8bdb-720a-4f4e-a3b6-c6ade65ea8e0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12409 | f857dd3c-b987-498c-90fc-bf547a232a92 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11828 | 58638b70-8fe1-4e07-ab94-5cb25b14e591 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11824 | 6669ee54-d28c-46a4-94ab-13b3b9234548 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9865 | 7ec0db71-a99e-411c-b581-f0189e45cd87 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 39000 | 518a258a-59c5-4065-aaae-df7fa18594f0 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 13663 | 1686beb5-c6c2-49b8-9434-0723cfb821e0 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PAPHTZ / gdsPNR "" (Book, UAE); tickets GF-722137053478(Booked), GF-722137053479(Booked)
- cleanup PAPHTZ: first Void 409 (cid c22ce3a2-65a4-4fb2-9306-2d93fd3e1d6a), retry after 20 s 409 (cid a6cb29de-48b5-4695-bb16-e0b7139a4d3c)
- cleanup PAPHTZ: Void 409 cid a6cb29de-48b5-4695-bb16-e0b7139a4d3c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
