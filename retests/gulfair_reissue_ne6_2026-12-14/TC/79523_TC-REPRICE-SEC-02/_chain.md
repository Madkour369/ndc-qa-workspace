# 79523_TC-REPRICE-SEC-02 - TC-REPRICE-SEC-02 - Reprice with an invalid x-api-key returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REPRICE-SEC-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OYNKPC (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Security | random x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1851 | 370883ab-ac08-43d4-8e89-c1d362908d65 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5182 | a0bdb336-cb42-4dc5-9a47-58be0bddc927 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | ea14e708-f838-4ecb-a577-9f28a05bbb48 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41120 | 76150b14-2119-4988-b02e-1a59b8f3d671 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10251 | ac183278-ef0e-4937-9dfd-4f620fce161e | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11042 | f1e9f7f7-ff3c-43df-822e-a4ff9ef79a69 | 06_Reshop_req_res.json |
| 7 | Reprice_InvalidApiKey | POST api/v2/Reissue/Reprice | 401 | 122 | 2633051e-e1a7-4eae-b91c-a7c3130d7434 | 07_Reprice_InvalidApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNKPC / gdsPNR "" (Book, UAE); tickets GF-722137052407(Booked)
- cleanup OYNKPC: Void 200 cid 08a57841-ab82-430c-ba61-133713900e3a ["722137052407:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
