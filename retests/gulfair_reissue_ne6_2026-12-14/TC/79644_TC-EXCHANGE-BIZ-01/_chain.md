# 79644_TC-EXCHANGE-BIZ-01 - TC-EXCHANGE-BIZ-01 - The infant ticket is reissued together with the adult ticket

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SKABSR (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053070(Booked), null-722137053183(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137053171,722137053172 / exchange 722137053070,722137053183 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053070,722137053183 / exchange 722137053070,722137053183 |
| 5 | Exchange | Business Rule | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:INF; tickets before {"PAX1":"722137053171","PAX2":"722137053172"} exchange null-722137053070(Booked), null-722137053183(Booked) after {"PAX1":"722137053070","PAX2":"722137053183"} |
| 6 | Retrieve | Business Rule | infant still linked to its adult after Exchange (GF-BUG-18) | FAIL | before [{"id":"PAX2","parent":"PAX1"}] / after [{"id":"PAX2","parent":null}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1708 | 333dd9b5-4457-4228-9d5d-5a1159346128 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5356 | 4166cea2-6f9e-4d6c-bcfb-25af3b755e80 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 188 | 8c0b01a3-f89d-4884-a18d-69fa56edc7ae | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48774 | 3569e0b8-3519-4058-af9c-ded889e1cf96 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12367 | 350a5e0a-3f61-4446-89de-8f599ce61fbf | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12310 | 6a864d79-2cb2-410e-bb1f-8999fa50736f | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11475 | 97d747cb-c1c5-4195-b8b9-10782f528a46 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9426 | e2ef8652-264e-46c0-b71d-0f7711105a40 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 37795 | 01e31f03-c66f-4b3f-a07a-3b3696c4822b | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11337 | da628d6a-d710-4f94-9527-be519e112fce | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKABSR / gdsPNR "" (Book, UAE); tickets GF-722137053171(Booked), GF-722137053172(Booked)
- cleanup SKABSR: first Void 409 (cid 2f9d821d-c3c6-41ca-9c35-d1f7bc5a573e), retry after 20 s 409 (cid 22bb3f5b-73ef-44ab-8fbb-29f28773a546)
- cleanup SKABSR: Void 409 cid 22bb3f5b-73ef-44ab-8fbb-29f28773a546 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
