# 79642_TC-REISSUE-BIZ-08 - TC-REISSUE-BIZ-08 - The ticket count is the same before and after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SMPPZO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053084(Booked), null-722137053215(Booked), null-722137053216(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137053212,722137053213,722137053214 / exchange 722137053084,722137053215,722137053216 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053084,722137053215,722137053216 / exchange 722137053084,722137053215,722137053216 |
| 5 | Exchange | Business Rule | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:ADT,PAX3:CHD; tickets before {"PAX1":"722137053212","PAX2":"722137053213","PAX3":"722137053214"} exchange null-722137053084(Booked), null-722137053215(Booked), null-722137053216(Booked) after {"PAX1":"722137053084","PAX2":"722137053215","PAX3":"722137053216"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1487 | 10f010c8-571e-4151-a2e6-b163f25395fd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5365 | b5ff6d47-85fb-4f65-ac46-3665949fc372 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 18b5a626-ae43-412d-952c-07a85d591a8b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46791 | 8d69ca09-b8aa-4275-99b7-e62ac4c0b96c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11624 | c7db042f-81a9-4a78-961a-bfafa5f50cce | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11702 | 71676694-beae-46e8-b0ed-68539c41a807 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12241 | 056e61a7-d5b0-4682-ae28-70c2b827bd3c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10153 | 059beaab-8185-4d4f-82af-84bd3f7717fb | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 41609 | ba35e8e1-caa1-4bcd-a8af-a1c26c70e20a | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10747 | 39dc25d1-6442-4d20-865e-378e6b7eea91 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMPPZO / gdsPNR "" (Book, UAE); tickets GF-722137053212(Booked), GF-722137053213(Booked), GF-722137053214(Booked)
- cleanup SMPPZO: first Void 409 (cid 8dbe32d9-efad-4bc3-bbd6-7e58099ba183), retry after 20 s 409 (cid e288b1aa-c18b-4e6d-8a20-5e1f44c4469a)
- cleanup SMPPZO: Void 409 cid e288b1aa-c18b-4e6d-8a20-5e1f44c4469a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
