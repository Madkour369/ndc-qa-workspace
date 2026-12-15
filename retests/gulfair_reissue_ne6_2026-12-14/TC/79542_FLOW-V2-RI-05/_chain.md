# 79542_FLOW-V2-RI-05 - FLOW-V2-RI-05 - An Economy to Business change completes end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHAZL (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052547(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052544 / exchange 722137052547 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052547 / exchange 722137052547 |
| 5 | Retrieve | Positive | Retrieve cabin Business | PASS | BUSINESS |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1457 | fb1e1feb-90d5-4c4c-8007-d7e58921b87e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4925 | 840ff2d2-ff50-45ca-960a-1b4f6616533a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 3777ed16-d831-4d3a-b9cb-fce4fa191c94 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38722 | 8a4a2dcd-a2fe-4c80-90c9-dc673a775dc3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11623 | 5411a2eb-4324-4093-957a-84cce92b0434 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10825 | 0679469b-2954-471e-a5c1-06c44c96e28e | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3929 | 109e4cd3-5d0c-49c3-9459-8e23e9008a8a | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11407 | 0601f7e4-41e7-4817-9175-b6aee588d7ab | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8190 | 1a10d5ad-37ea-44b5-9a27-4cdeacd0deba | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33295 | 5c71b77c-3064-473d-a61f-64353730396d | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8886 | 5dd81527-bb7d-4917-b45d-053f558e2b04 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHAZL / gdsPNR "" (Book, UAE); tickets GF-722137052544(Booked)
- cleanup OYHAZL: first Void 409 (cid 44f6664c-55ef-4040-94c7-6c05fc4b0f60), retry after 20 s 409 (cid 91c40b30-3181-4f15-85b5-30bb0d9b4b0b)
- cleanup OYHAZL: Void 409 cid 91c40b30-3181-4f15-85b5-30bb0d9b4b0b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
