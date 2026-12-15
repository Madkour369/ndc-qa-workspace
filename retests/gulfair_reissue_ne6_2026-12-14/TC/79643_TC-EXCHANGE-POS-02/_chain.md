# 79643_TC-EXCHANGE-POS-02 - TC-EXCHANGE-POS-02 - Exchange on an ADT, CHD and INF booking returns a ticket for every passenger

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-EXCHANGE-POS-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SAWKEK (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053238(Booked), null-722137053319(Booked), null-722137053239(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137053233,722137053234,722137053235 / exchange 722137053238,722137053319,722137053239 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053238,722137053319,722137053239 / exchange 722137053238,722137053319,722137053239 |
| 5 | Exchange | Positive | one new ticket for every passenger (ticket count before = Exchange = after) | PASS | passengers PAX1:ADT,PAX2:CHD,PAX3:INF; tickets before {"PAX1":"722137053233","PAX2":"722137053234","PAX3":"722137053235"} exchange null-722137053238(Booked), null-722137053319(Booked), null-722137053239(Booked) after {"PAX1":"722137053238","PAX2":"722137053319","PAX3":"722137053239"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1667 | 5b87fa0b-209e-40c1-82f3-15a605c4232d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5595 | ca24fc0f-9de9-4668-be77-185ca0efbd81 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 152 | 298eac6d-6269-4f31-aaf7-aff481c6a458 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47089 | f5572180-9591-4693-a49d-51d5876dd313 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10499 | 7194b203-41a8-4629-86e2-c4a9605497f0 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11300 | 6605d464-ea27-42cc-aca7-e484ad8640d3 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10933 | b23a1d5a-80a9-4bd5-aaeb-528156059f25 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9422 | 6ba4ef84-2836-4424-82ef-bff43d484e84 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 39619 | f4c94a5e-6669-4dfe-acaf-35f7bcdc7991 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10214 | f55a903d-aa3d-4a9a-b1a3-e018b90451b2 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAWKEK / gdsPNR "" (Book, UAE); tickets GF-722137053233(Booked), GF-722137053234(Booked), GF-722137053235(Booked)
- cleanup SAWKEK: first Void 409 (cid 8da0f972-8054-44e7-891a-7952991fea81), retry after 20 s 409 (cid 477ec79e-aa22-453b-bebd-77f526c1fe74)
- cleanup SAWKEK: Void 409 cid 477ec79e-aa22-453b-bebd-77f526c1fe74 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
