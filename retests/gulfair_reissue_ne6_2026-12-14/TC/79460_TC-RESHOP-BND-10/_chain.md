# 79460_TC-RESHOP-BND-10 - TC-RESHOP-BND-10 - A 9-passenger booking (7 ADT + 1 CHD + 1 INF) is reshopped and exchanged for all 9 passengers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZDRQI (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052375(Booked), null-722137052259(Booked), null-722137052260(Booked), null-722137052376(Booked), null-722137052377(Booked), null-722137052261(Booked), null-722137052262(Booked), null-722137052378(Booked), null-722137052379(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052359,722137052360,722137052361,722137052362,722137052363,722137052364,722137052365,722137052366,722137052367 / exchange 722137052375,722137052259,722137052260,722137052376,722137052377,722137052261,722137052262,722137052378,722137052379 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052375,722137052259,722137052260,722137052376,722137052377,722137052261,722137052262,722137052378,722137052379 / exchange 722137052375,722137052259,722137052260,722137052376,722137052377,722137052261,722137052262,722137052378,722137052379 |
| 5 | Exchange | Boundary | 9 new tickets | PASS | tickets null-722137052375(Booked), null-722137052259(Booked), null-722137052260(Booked), null-722137052376(Booked), null-722137052377(Booked), null-722137052261(Booked), null-722137052262(Booked), null-722137052378(Booked), null-722137052379(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2277 | 73c69790-a502-4143-a883-aaad87f143cf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5591 | f6f878c2-ee4a-4468-bfe8-d106a529707f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 6fb29c0c-73bb-494c-b98f-8d00b27e53c9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 60318 | 17340cb8-77d4-4734-859b-b5a02c192133 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 18821 | 2e387da4-9840-412e-8550-bef8b4ff53e3 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 17089 | 9d9aefbf-8d65-4d70-92c6-14d292cafd03 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 16058 | cfdd1922-f35d-4d3a-bb0e-d791416d8ff8 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 13046 | 80cb059d-f70e-4e09-824b-be56eef193b3 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 60152 | f2b7d108-839a-4ef2-9c4a-6474c0b8f689 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 12644 | 6aec23f0-d306-47c3-8820-b8906b203f9e | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 7960 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZDRQI / gdsPNR "" (Book, UAE); tickets GF-722137052359(Booked), GF-722137052360(Booked), GF-722137052361(Booked), GF-722137052362(Booked), GF-722137052363(Booked), GF-722137052364(Booked), GF-722137052365(Booked), GF-722137052366(Booked), GF-722137052367(Booked)
- cleanup OZDRQI: first Void 409 (cid b7f39fea-65e3-4f53-bd3f-6587409d9872), retry after 20 s 409 (cid c02235b0-e9d3-4b02-9f40-b0b204dd4bbf)
- cleanup OZDRQI: Void 409 cid c02235b0-e9d3-4b02-9f40-b0b204dd4bbf ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
