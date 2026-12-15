# GF-COM-01 - Superseded Reprice, concurrent and duplicate Exchange with the same ids

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-03, TC-RI-COMMIT-NEG-06, TC-RI-COMMIT-NEG-07, TC-RI-COMMIT-NEG-09; #66441 bug patterns: -
- **Verdict: FAIL**
- concurrent 200/409, duplicate 200, superseded 200
- PNRs: RNFSAL (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | two concurrent Exchanges with the same ids produce exactly one reissue (TC-RI-COMMIT-NEG-07) | PASS | A HTTP 200 / B HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; tickets A GF-722137053893(Booked) B  |
| 2 | Exchange | Negative | duplicate Exchange after success does not issue another ticket (TC-RI-COMMIT-NEG-06) | FAIL | HTTP 200 GF-722137053893(Booked) |
| 3 | Exchange | Negative | Exchange with the superseded first Reprice rejected after the booking was reissued (TC-RI-COMMIT-NEG-03 / NEG-09) | FAIL | HTTP 200 GF-722137053893(Booked) |
| 4 | Retrieve (post-exchange) | Integration | exactly one ticket per passenger after the concurrency tests (TC-RI-COMMIT-NEG-06) | PASS | before GF-722137053887(Booked) / after GF-722137053893(Booked); segments GF0501 DXB-BAH 2027-01-21T07:45:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1624 | bb47729c-ca88-4481-b8f9-b78136d0baaa | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5236 | 3649e4b4-0966-4f5b-9698-950b5c5cedb0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | 0e84ff47-343d-4e05-a674-85858a245f0f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39711 | 1ce82925-fc6c-46bf-aee4-7039123ae73d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9197 | 868562e2-8baf-41dc-9584-814bada666a7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11761 | 21ef710e-85de-4ec8-bb10-0c589f58aff0 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4914 | 1f2a0e3c-96b4-40d8-8d92-a0c244d492ff | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10795 | bf894a4a-c094-48cd-a227-f31460de9fac | 08_Reshop_req_res.json |
| 9 | Reprice_1_offer0 | POST api/v2/Reissue/Reprice | 200 | 7547 | 06cd64bb-687a-43b8-aae7-5073edad6c17 | 09_Reprice_1_offer0_req_res.json |
| 10 | Reprice_2_offer1 | POST api/v2/Reissue/Reprice | 200 | 8086 | ce05144a-e995-4f54-afb0-6d549e204054 | 10_Reprice_2_offer1_req_res.json |
| 11 | Exchange_Concurrent_B | POST api/v2/Reissue/Exchange | 409 | 493 | d131dfd4-0dfb-43e4-973d-01340d0ce1e4 | 11_Exchange_Concurrent_B_req_res.json |
| 12 | Exchange_Concurrent_A | POST api/v2/Reissue/Exchange | 200 | 31409 | 40553106-4831-4c30-9153-2c2ab0251330 | 12_Exchange_Concurrent_A_req_res.json |
| 13 | Exchange_Duplicate | POST api/v2/Reissue/Exchange | 200 | 23492 | 1fda29eb-6d41-41ad-80f0-1f1405dc8bd0 | 13_Exchange_Duplicate_req_res.json |
| 14 | Exchange_SupersededReprice_1 | POST api/v2/Reissue/Exchange | 200 | 23551 | 60ddf41e-5ec8-4061-b177-ebbd3c0d3078 | 14_Exchange_SupersededReprice_1_req_res.json |
| 15 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9868 | a4acecf5-a4d4-493e-a829-7663c8352f50 | 15_Retrieve_After_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RNFSAL / gdsPNR "" (Book, KSA); tickets GF-722137053887(Booked)
- cleanup RNFSAL: first Void 409 (cid ae127251-6525-4bd2-9d07-efab63510c20), retry after 20 s 409 (cid 7a6009b9-99bc-43e2-9ff0-c3ff273a0f4e)
- cleanup RNFSAL: Void 409 cid 7a6009b9-99bc-43e2-9ff0-c3ff273a0f4e ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
