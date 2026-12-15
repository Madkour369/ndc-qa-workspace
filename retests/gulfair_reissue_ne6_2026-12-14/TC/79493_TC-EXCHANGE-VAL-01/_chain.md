# 79493_TC-EXCHANGE-VAL-01 - TC-EXCHANGE-VAL-01 - A missing "supplier" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Supplier: Select a valid Supplier
- PNRs: SAGLBE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A missing "supplier" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052289(Booked) / after GF-722137052289(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1427 | 90c97d92-20c6-43c5-87b2-bfcf95ba315c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5194 | e6d2081e-1f50-4113-a6c1-e423ccc00227 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 4591b8c4-eb74-45b8-b55d-a3e214c4ab85 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41312 | e14e9ab2-1667-4a93-bafa-06a516761b71 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10050 | 2c6501ed-51dd-44fd-99ce-9cb1702779b1 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9681 | 274f5e11-ff9d-48c5-a006-a38c9087afb6 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10471 | c78ac534-8a97-4aa4-adf1-31ce6174eb7d | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8544 | 5f6b231a-1c63-4329-a7cb-ed217d97dd0a | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-01 | POST api/v2/Reissue/Exchange | 400 | 121 | 4dc89840-c4a7-4c84-84e4-e87b57495433 | 09_Exchange_VAL-01_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9433 | 273252a4-469a-4bbc-b6be-6ab6ee8d2b4e | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAGLBE / gdsPNR "" (Book, UAE); tickets GF-722137052289(Booked)
- cleanup SAGLBE: Void 200 cid af07299e-00f3-4cc5-aefd-ab1a786a69e0 ["722137052289:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
