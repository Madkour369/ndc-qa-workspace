# 79540_FLOW-V2-RI-02 - FLOW-V2-RI-02 - A date change completes on a booking ticketed through Hold and BookAfterHold

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OWCZTK (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052542(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052536 / exchange 722137052542 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052542 / exchange 722137052542 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1735 | 9436faa6-0cc6-4060-bb15-c446318e3277 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5203 | 7d2fbb69-7801-4650-ab9d-67e94de2918a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 3398191d-a8d7-48df-aed8-8c451af41b14 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13759 | 112ba0ac-a3fe-4bec-981c-bd8abaa10c78 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3870 | 26f4f005-e10c-4e86-a15c-669f11d1d9f3 | 05_Retrieve_req_res.json |
| 6 | BookAfterHold | POST api/v2/FlightBooking/BookAfterHold | 200 | 22268 | 761769d1-5630-4629-afef-5a27f227e714 | 06_BookAfterHold_req_res.json |
| 7 | Retrieve_AfterBookAfterHold | POST api/v2/FlightBooking/Retrieve | 200 | 11999 | 136167c6-1139-421c-9ee9-96fab34f8bc0 | 07_Retrieve_AfterBookAfterHold_req_res.json |
| 8 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9426 | 29fa3781-e275-4675-b0f1-dc4bd7ddc562 | 08_Retrieve_BeforeReissue_req_res.json |
| 9 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4377 | d450c9ee-15bc-4923-a33e-d8a27d96159d | 09_Eligibility_req_res.json |
| 10 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10678 | 1fb2b6c7-5f2d-416c-9dab-ddf77644c81e | 10_Reshop_req_res.json |
| 11 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7886 | 3f1297e6-9ed9-4b46-86d6-5f776466fbbd | 11_Reprice_req_res.json |
| 12 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33105 | 4a04e8ea-b22e-4deb-8602-db39ddcc29a3 | 12_Exchange_req_res.json |
| 13 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7812 | 98d8f4ab-0ea9-4d2a-a201-a97a890e65d6 | 13_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWCZTK / gdsPNR "" (Hold, UAE); tickets none
- cleanup OWCZTK: first Void 409 (cid c96643e4-e5d3-410d-a35a-2b92814f843f), retry after 20 s 409 (cid 38157e2e-4727-4467-8599-6f16dfdd1f85)
- cleanup OWCZTK: Void 409 cid 38157e2e-4727-4467-8599-6f16dfdd1f85 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
