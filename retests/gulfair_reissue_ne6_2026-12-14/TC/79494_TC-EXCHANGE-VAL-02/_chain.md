# 79494_TC-EXCHANGE-VAL-02 - TC-EXCHANGE-VAL-02 - A missing "credentialsSelector" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | CredentialsSelector: Select a valid CredentialsSelector
- PNRs: OZBIWM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A missing "credentialsSelector" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052284(Booked) / after GF-722137052284(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1437 | 98ab4f06-6ccd-4fd2-a91a-66a7d9aea413 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5337 | 7453efdf-36bf-46e1-b998-8e311779608b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | f7d26032-8981-426f-ad6b-e0b46d2a4651 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42456 | d98af5e1-d117-4142-9eaa-0f0cd7142e3f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10899 | 56d0a576-aefe-4248-aa90-9859cc408611 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9119 | 655f7898-353a-43a2-a1db-b63ce0426de9 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10422 | a0f669c6-6962-4ba3-9c58-e2eb6227cb05 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8345 | 6546f1ea-2281-42f0-9308-645cd067a181 | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-02 | POST api/v2/Reissue/Exchange | 400 | 126 | ef8ba47d-3142-403f-9f44-5f877ba3eec3 | 09_Exchange_VAL-02_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10369 | c574070f-dac1-442e-96c9-17ce73f9105c | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZBIWM / gdsPNR "" (Book, UAE); tickets GF-722137052284(Booked)
- cleanup OZBIWM: Void 200 cid d0a9e4c9-1ede-4b18-ab80-efc18e677546 ["722137052284:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
