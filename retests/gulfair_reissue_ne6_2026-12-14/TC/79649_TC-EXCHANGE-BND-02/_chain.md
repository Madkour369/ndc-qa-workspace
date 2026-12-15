# 79649_TC-EXCHANGE-BND-02 - TC-EXCHANGE-BND-02 - The sixth exchange on one PNR is rejected after five auto-exchanges

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-EXCHANGE-BND-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OXQZAR (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Boundary | Exchange 1 HTTP 200 | PASS | HTTP 200; null-722137052874(Booked) |
| 2 | Exchange | Boundary | Exchange 2 HTTP 200 | PASS | HTTP 200; null-722137053110(Booked) |
| 3 | Exchange | Boundary | Exchange 3 HTTP 200 | PASS | HTTP 200; null-722137053029(Booked) |
| 4 | Exchange | Boundary | Exchange 4 HTTP 200 | PASS | HTTP 200; null-722137053034(Booked) |
| 5 | Exchange | Boundary | Exchange 5 HTTP 200 | PASS | HTTP 200; null-722137053038(Booked) |
| 6 | Reissue | Boundary | sixth reissue rejected (409, maximum number of exchanges reached) | FAIL | 5 x Exchange 200,200,200,200,200; sixth attempt stopped at api/v2/Reissue/Exchange HTTP 200 (INFERRED limit observed on Oman Air; a FAIL is a question for the user) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1301 | e2c01f64-29c8-47c5-9c9d-1cd3595ac5db | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5123 | 636b7214-553d-4782-b839-6a344fda70e9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 839059f1-4600-446e-8cc6-c5d0c13b60dc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 55298 | da62ed11-9c04-4295-97fc-63447225308c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 15076 | 2a66dadf-c435-4655-82e0-3da5b425fdcd | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11842 | 09684777-338f-49ef-8559-2994e1fa66f1 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop_1 | POST api/v2/Reissue/Reshop | 200 | 14780 | 6082dfca-8d9f-4896-970a-5a771b14a8a4 | 07_Reshop_1_req_res.json |
| 8 | Reprice_1 | POST api/v2/Reissue/Reprice | 200 | 9899 | ca340edc-c03e-4bb1-8de6-5717358b0387 | 08_Reprice_1_req_res.json |
| 9 | Exchange_1 | POST api/v2/Reissue/Exchange | 200 | 53205 | cbb159d2-8925-4abe-af46-6f7f32a26079 | 09_Exchange_1_req_res.json |
| 10 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 14578 | c1c49cf7-c1e3-4d2e-a6d4-283330bc9cc7 | 10_Retrieve_BeforeReissue_req_res.json |
| 11 | Reshop_2 | POST api/v2/Reissue/Reshop | 200 | 17099 | 161c9c08-4e34-4bdb-ba6a-33921eadb4c6 | 11_Reshop_2_req_res.json |
| 12 | Reprice_2 | POST api/v2/Reissue/Reprice | 200 | 11850 | 1d74c460-09eb-4e58-aeaa-066472d3ad37 | 12_Reprice_2_req_res.json |
| 13 | Exchange_2 | POST api/v2/Reissue/Exchange | 200 | 51803 | 4848c66b-09dc-44ea-8c20-121751d513e2 | 13_Exchange_2_req_res.json |
| 14 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12704 | 03448bf7-1d73-4334-990b-1e5eb0e27c30 | 14_Retrieve_BeforeReissue_req_res.json |
| 15 | Reshop_3 | POST api/v2/Reissue/Reshop | 200 | 16173 | 30a3ab52-41a7-4abb-85cd-21a3087f44ad | 15_Reshop_3_req_res.json |
| 16 | Reprice_3 | POST api/v2/Reissue/Reprice | 200 | 9566 | db7f0348-a2c9-49eb-9bd5-3372f0785962 | 16_Reprice_3_req_res.json |
| 17 | Exchange_3 | POST api/v2/Reissue/Exchange | 200 | 45073 | 920ffff7-fc0c-473d-9fd8-3d85b6bc413f | 17_Exchange_3_req_res.json |
| 18 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10082 | 3b224f72-0c33-4616-ac10-b8d4f254a24a | 18_Retrieve_BeforeReissue_req_res.json |
| 19 | Reshop_4 | POST api/v2/Reissue/Reshop | 200 | 15247 | c5f21d3e-74bc-4a1d-9631-1585d3afe873 | 19_Reshop_4_req_res.json |
| 20 | Reprice_4 | POST api/v2/Reissue/Reprice | 200 | 9365 | 001baf97-70d2-4ad6-a07e-cb85da860ea9 | 20_Reprice_4_req_res.json |
| 21 | Exchange_4 | POST api/v2/Reissue/Exchange | 200 | 39900 | c55649ea-a51c-43c4-98f3-79009a501020 | 21_Exchange_4_req_res.json |
| 22 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11946 | 444e061a-db12-4804-81a1-dbac86594335 | 22_Retrieve_BeforeReissue_req_res.json |
| 23 | Reshop_5 | POST api/v2/Reissue/Reshop | 200 | 12168 | 4bdffaf0-8e55-4eec-933b-de96cdb8f67c | 23_Reshop_5_req_res.json |
| 24 | Reprice_5 | POST api/v2/Reissue/Reprice | 200 | 9141 | 26ba28d4-e3da-40a0-aee8-20a5690f2821 | 24_Reprice_5_req_res.json |
| 25 | Exchange_5 | POST api/v2/Reissue/Exchange | 200 | 37884 | c2ab9baf-9ace-4c72-bfc6-d59a0796432e | 25_Exchange_5_req_res.json |
| 26 | Reshop_6 | POST api/v2/Reissue/Reshop | 200 | 13278 | f81bbee8-4a8e-4e2b-8666-b23a8e83d56e | 26_Reshop_6_req_res.json |
| 27 | Reprice_6 | POST api/v2/Reissue/Reprice | 200 | 9933 | b1b468eb-3598-4878-8b4d-99381d2228da | 27_Reprice_6_req_res.json |
| 28 | Exchange_6 | POST api/v2/Reissue/Exchange | 200 | 37904 | 3463159f-3595-4d2d-9653-48ca0bd6ffe9 | 28_Exchange_6_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXQZAR / gdsPNR "" (Book, UAE); tickets GF-722137052916(Booked)
- cleanup OXQZAR: first Void 409 (cid 4cbcbbc1-6eb8-4af7-85e7-b7ff608afe06), retry after 20 s 409 (cid 6705d63f-3e99-455f-b891-0b4cdc2c234a)
- cleanup OXQZAR: Void 409 cid 6705d63f-3e99-455f-b891-0b4cdc2c234a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
