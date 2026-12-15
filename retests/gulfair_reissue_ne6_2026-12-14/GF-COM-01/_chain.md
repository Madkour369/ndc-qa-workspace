# GF-COM-01 - Superseded Reprice, concurrent and duplicate Exchange with the same ids

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-03, TC-RI-COMMIT-NEG-06, TC-RI-COMMIT-NEG-07, TC-RI-COMMIT-NEG-09; #66441 bug patterns: -
- **Verdict: FAIL**
- concurrent 200/409, duplicate 200, superseded 200
- PNRs: QOKKBS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | two concurrent Exchanges with the same ids produce exactly one reissue (TC-RI-COMMIT-NEG-07) | PASS | A HTTP 200 / B HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; tickets A null-722137052123(Booked) B  |
| 2 | Exchange | Negative | duplicate Exchange after success does not issue another ticket (TC-RI-COMMIT-NEG-06) | FAIL | HTTP 200 GF-722137052123(Booked) |
| 3 | Exchange | Negative | Exchange with the superseded first Reprice rejected after the booking was reissued (TC-RI-COMMIT-NEG-03 / NEG-09) | FAIL | HTTP 200 GF-722137052123(Booked) |
| 4 | Retrieve (post-exchange) | Integration | exactly one ticket per passenger after the concurrency tests (TC-RI-COMMIT-NEG-06) | PASS | before GF-722137052058(Booked) / after GF-722137052123(Booked); segments GF0501 DXB-BAH 2027-01-20T07:45:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1288 | 16ac6b84-05ba-4f44-a81d-043d6f6511fe | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5157 | 8fde429a-b1da-4e80-82db-9a01236dfbd2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | 12014c0e-0893-4d33-992f-bf2418c81092 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37204 | 81d6108a-4c11-46ed-b596-221891295f27 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9108 | 3a371b43-c3fb-4355-8c28-96789cb1e607 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9319 | 3f1115ec-d0ba-4a3b-8a76-68d4a236f56c | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3712 | 61548313-34bb-45b1-a612-e6e483fc0e0a | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9544 | 1b6e0ca9-a590-4efb-a12b-739ab2a5e91c | 08_Reshop_req_res.json |
| 9 | Reprice_1_offer0 | POST api/v2/Reissue/Reprice | 200 | 7594 | 7d241bca-0674-4fd3-a0f5-e20a900d6f4b | 09_Reprice_1_offer0_req_res.json |
| 10 | Reprice_2_offer1 | POST api/v2/Reissue/Reprice | 200 | 7821 | 17773f40-0a91-4990-97e5-e8e5426a8253 | 10_Reprice_2_offer1_req_res.json |
| 11 | Exchange_Concurrent_B | POST api/v2/Reissue/Exchange | 409 | 612 | 4532653b-f981-48bb-a2c1-73fc62ab6d8d | 11_Exchange_Concurrent_B_req_res.json |
| 12 | Exchange_Concurrent_A | POST api/v2/Reissue/Exchange | 200 | 29360 | af047e3d-0d38-498b-8b53-a40d9b029c4a | 12_Exchange_Concurrent_A_req_res.json |
| 13 | Exchange_Duplicate | POST api/v2/Reissue/Exchange | 200 | 19801 | 1217632b-9e8d-4655-a453-5f4c77daa27a | 13_Exchange_Duplicate_req_res.json |
| 14 | Exchange_SupersededReprice_1 | POST api/v2/Reissue/Exchange | 200 | 19605 | 174d9658-37ed-4dba-97c3-221b14ce3e0c | 14_Exchange_SupersededReprice_1_req_res.json |
| 15 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8656 | 7ee089ff-03e8-47cc-8806-3d71782993d3 | 15_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QOKKBS / gdsPNR "" (Book, UAE); tickets GF-722137052058(Booked)
- cleanup QOKKBS: first Void 409 (cid 6353ef16-628b-4a82-9029-17ff34493817), retry after 20 s 409 (cid bb965cbc-fa61-4deb-be1a-e72717d00779)
- cleanup QOKKBS: Void 409 cid bb965cbc-fa61-4deb-be1a-e72717d00779 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
