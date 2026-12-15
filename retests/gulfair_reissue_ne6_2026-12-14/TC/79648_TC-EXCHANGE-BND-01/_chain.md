# 79648_TC-EXCHANGE-BND-01 - TC-EXCHANGE-BND-01 - A second reissue on an already reissued PNR succeeds

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-EXCHANGE-BND-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYQKQT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052909(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052901 / exchange 722137052909 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052909 / exchange 722137052909 |
| 5 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052936(Booked) |
| 6 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052909 / exchange 722137052936 |
| 7 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-27; have DXB-BAH 2027-01-27 |
| 8 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052936 / exchange 722137052936 |
| 9 | Exchange | Boundary | second Exchange HTTP 200 with new tickets | PASS | HTTP 200; null-722137052936(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1723 | f1e5d193-17f2-4fa6-9416-8269cbf32717 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5057 | 9e4153ba-f305-4750-8407-c21094d8c55b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 177 | 33e276b3-9171-454f-8013-893b47467d64 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38876 | 503ca4a9-065d-41f9-bf53-cea021c119c6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8924 | 948fbc7f-05f5-4a7f-aa08-8ad4725639af | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9992 | df9a5232-8472-4450-a344-024aaf150179 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9879 | 4a0e0c06-3ba1-49fa-9492-184d356e0f36 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8042 | 284a437b-b1a7-4bb0-9f20-ce0703e2175e | 08_Reprice_req_res.json |
| 9 | Exchange_1 | POST api/v2/Reissue/Exchange | 200 | 30518 | 927688aa-2b35-4367-a9a9-f159b274dcee | 09_Exchange_1_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10613 | 035b6346-feaa-4eba-b70f-acc67b147083 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 19016 | b1211b04-41e9-4983-8569-3c777866c9f6 | 11_Retrieve_BeforeReissue_req_res.json |
| 12 | Reshop_2 | POST api/v2/Reissue/Reshop | 200 | 14657 | 3fdfb3f9-06e5-4421-bcfd-9ec312cdc662 | 12_Reshop_2_req_res.json |
| 13 | Reprice_2 | POST api/v2/Reissue/Reprice | 200 | 10649 | 35d1384b-c720-4348-a6f7-1a28a6b58710 | 13_Reprice_2_req_res.json |
| 14 | Exchange_2 | POST api/v2/Reissue/Exchange | 200 | 46820 | ace4ed60-feaa-4989-ae20-dd73b2a68e1a | 14_Exchange_2_req_res.json |
| 15 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 17320 | fc88cf2e-b6cc-46d6-96f9-efe85746e94d | 15_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYQKQT / gdsPNR "" (Book, UAE); tickets GF-722137052901(Booked)
- cleanup OYQKQT: first Void 409 (cid c4bc4e2e-fe4c-4a5c-9669-0e7a2c882efc), retry after 20 s 409 (cid a8d1b3ad-85a1-42a4-9e4b-1f87f4bb6642)
- cleanup OYQKQT: Void 409 cid a8d1b3ad-85a1-42a4-9e4b-1f87f4bb6642 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
