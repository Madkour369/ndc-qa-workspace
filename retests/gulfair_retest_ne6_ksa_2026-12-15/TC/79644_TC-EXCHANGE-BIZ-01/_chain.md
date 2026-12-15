# 79644_TC-EXCHANGE-BIZ-01 - TC-EXCHANGE-BIZ-01 - The infant ticket is reissued together with the adult ticket

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RNQSRZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 GF-722137054031(Booked), GF-722137054032(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137054025,722137054026 / exchange 722137054031,722137054032 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137054031,722137054032 / exchange 722137054031,722137054032 |
| 5 | Exchange | Business Rule | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:INF; tickets before {"PAX1":"722137054025","PAX2":"722137054026"} exchange GF-722137054031(Booked), GF-722137054032(Booked) after {"PAX1":"722137054031","PAX2":"722137054032"} |
| 6 | Retrieve | Business Rule | infant still linked to its adult after Exchange (GF-BUG-18) | FAIL | before [{"id":"PAX2","parent":"PAX1"}] / after [{"id":"PAX2","parent":null}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7681 | c3d47f05-7a2b-4a48-bf5f-9acd02540b64 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5667 | 2722bde6-e26e-4db9-95fd-9f3abae1d3f7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 403 | e0ddeed8-8509-42f3-85da-b9ea47779424 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 52152 | 518145f4-9a53-45bc-843e-71062c37325d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12208 | 100e5f0f-7a29-4ff9-a5c3-d53d89e4ef53 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11982 | 467f44c6-5bf8-420b-8c2a-0b8b40f4f857 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12219 | 6e54d4d2-ce32-49fa-a6b1-29a5328ebd5c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9113 | 2ebd32a5-8801-44b4-a427-a3b6b72b4c81 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 42068 | 9ab91bd5-1b82-4187-b75c-e7f7a6aac7ab | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 12923 | d8a2adcf-8d74-40f2-9f82-ab8d022b7bdf | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1066 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RNQSRZ / gdsPNR "" (Book, KSA); tickets GF-722137054025(Booked), GF-722137054026(Booked)
- cleanup RNQSRZ: first Void 409 (cid f6a984d3-f1c5-4a10-8129-85364145ddd3), retry after 20 s 409 (cid d9c9f31e-8518-4ac1-a072-9f0a9e5c7cd4)
- cleanup RNQSRZ: Void 409 cid d9c9f31e-8518-4ac1-a072-9f0a9e5c7cd4 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
