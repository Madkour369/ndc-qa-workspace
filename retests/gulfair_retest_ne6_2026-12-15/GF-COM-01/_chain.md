# GF-COM-01 - Superseded Reprice, concurrent and duplicate Exchange with the same ids

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-03, TC-RI-COMMIT-NEG-06, TC-RI-COMMIT-NEG-07, TC-RI-COMMIT-NEG-09; #66441 bug patterns: -
- **Verdict: FAIL**
- concurrent 200/409, duplicate 200, superseded 200
- PNRs: RXNOKL (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | two concurrent Exchanges with the same ids produce exactly one reissue (TC-RI-COMMIT-NEG-07) | PASS | A HTTP 200 / B HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; tickets A GF-722137053607(Booked) B  |
| 2 | Exchange | Negative | duplicate Exchange after success does not issue another ticket (TC-RI-COMMIT-NEG-06) | FAIL | HTTP 200 GF-722137053607(Booked) |
| 3 | Exchange | Negative | Exchange with the superseded first Reprice rejected after the booking was reissued (TC-RI-COMMIT-NEG-03 / NEG-09) | FAIL | HTTP 200 GF-722137053607(Booked) |
| 4 | Retrieve (post-exchange) | Integration | exactly one ticket per passenger after the concurrency tests (TC-RI-COMMIT-NEG-06) | PASS | before GF-722137053498(Booked) / after GF-722137053607(Booked); segments GF0501 DXB-BAH 2027-01-21T07:45:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1358 | d58bc928-818e-4e61-bdfc-b9f3838a1d07 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5322 | bb89d399-32c5-45ff-92cc-e20c0e2a5a1e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 600 | e8fbbed9-9708-48a2-af61-73a6b4eb7392 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42560 | 0fa3689a-8948-42a2-aa8d-9c08bec4dfbc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9660 | 81d82b24-33f0-4916-970d-7bbfe5f778e7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9419 | 94fdad7a-3ae6-4a0e-845f-85ffe6219e45 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3569 | 8a758743-5041-4fd3-a4a4-ab9eafc992a5 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9444 | 15aac837-6494-4b09-a59b-309c228d208c | 08_Reshop_req_res.json |
| 9 | Reprice_1_offer0 | POST api/v2/Reissue/Reprice | 200 | 8522 | 0f3fd045-094d-4a75-b6b5-957a6f638ce6 | 09_Reprice_1_offer0_req_res.json |
| 10 | Reprice_2_offer1 | POST api/v2/Reissue/Reprice | 200 | 8264 | b803c691-462d-4163-8198-4297883861c9 | 10_Reprice_2_offer1_req_res.json |
| 11 | Exchange_Concurrent_B | POST api/v2/Reissue/Exchange | 409 | 646 | f30e7394-7f0b-4d28-af15-61bca27dca92 | 11_Exchange_Concurrent_B_req_res.json |
| 12 | Exchange_Concurrent_A | POST api/v2/Reissue/Exchange | 200 | 31127 | 607dec30-2364-4615-8536-0c2846758382 | 12_Exchange_Concurrent_A_req_res.json |
| 13 | Exchange_Duplicate | POST api/v2/Reissue/Exchange | 200 | 23328 | aded1ffb-22fb-4e27-aa85-63f4d2daaac8 | 13_Exchange_Duplicate_req_res.json |
| 14 | Exchange_SupersededReprice_1 | POST api/v2/Reissue/Exchange | 200 | 23780 | 9cfe0a16-5176-4beb-a012-3f866d781d75 | 14_Exchange_SupersededReprice_1_req_res.json |
| 15 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8897 | 8cf8b202-9cf2-4b36-a6ed-5f410bbfb554 | 15_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXNOKL / gdsPNR "" (Book, UAE); tickets GF-722137053498(Booked)
- cleanup RXNOKL: first Void 409 (cid c42bd3a0-7693-4387-ac36-102aa07412f0), retry after 20 s 409 (cid 946ce900-4c9c-4c0f-9c6b-505f18b19de0)
- cleanup RXNOKL: Void 409 cid 946ce900-4c9c-4c0f-9c6b-505f18b19de0 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
