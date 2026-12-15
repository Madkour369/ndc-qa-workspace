# 79489_TC-REPRICE-VAL-02 - TC-REPRICE-VAL-02 - A missing "credentialsSelector" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REPRICE-VAL-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | CredentialsSelector: Select a valid CredentialsSelector
- PNRs: SGKLRC (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Validation | A missing "credentialsSelector" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1213 | 5524414b-7b18-4dd2-ab63-48eaf7c1faf5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4904 | e09f6b86-c05d-4d47-9ff2-e746f5c3d881 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | d19ad611-22ce-4589-a0d4-ce9891445696 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41520 | 54269ad9-e210-4f60-976a-f2ff12d7ae08 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11121 | a93c530f-39dd-485f-bd2d-1e8bf0b6d735 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10890 | d77113f8-2075-4bbb-bafb-0f4a9fd0594c | 06_Reshop_req_res.json |
| 7 | Reprice_VAL-02 | POST api/v2/Reissue/Reprice | 400 | 160 | f1244fe5-9dff-406a-ab2b-07a21041c25b | 07_Reprice_VAL-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SGKLRC / gdsPNR "" (Book, UAE); tickets GF-722137052281(Booked)
- cleanup SGKLRC: Void 200 cid 70a611b1-9e59-442f-8bfc-2dccba97a647 ["722137052281:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
