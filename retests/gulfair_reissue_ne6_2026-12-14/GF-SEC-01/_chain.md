# GF-SEC-01 - x-api-key / Client-Id checks on Eligibility, Reshop, Reprice and Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RI-SEC-01, TC-RI-SEC-02, TC-RI-SEC-03, TC-RI-SEC-09; #66441 bug patterns: -
- **Verdict: PASS**
- auth checks
- PNRs: QOFUOD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | no x-api-key rejected (TC-RI-SEC-01) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Eligibility | Security | invalid x-api-key rejected (TC-RI-SEC-02) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 3 | Eligibility | Security | no Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 4 | Eligibility | Security | invalid Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 5 | Reshop | Security | no x-api-key rejected (TC-RI-SEC-01) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 6 | Reshop | Security | invalid x-api-key rejected (TC-RI-SEC-02) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 7 | Reshop | Security | no Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 8 | Reshop | Security | invalid Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 9 | Reprice | Security | no x-api-key rejected (TC-RI-SEC-01) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 10 | Reprice | Security | invalid x-api-key rejected (TC-RI-SEC-02) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 11 | Reprice | Security | no Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 12 | Reprice | Security | invalid Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 13 | Exchange | Security | no x-api-key rejected (TC-RI-SEC-01) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 14 | Exchange | Security | invalid x-api-key rejected (TC-RI-SEC-02) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 15 | Exchange | Security | no Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 16 | Exchange | Security | invalid Client-Id rejected (TC-RI-SEC-03) | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1273 | 08bf9583-5b86-445b-8047-7fee0bb9b06e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4858 | 884c1888-c434-461e-a904-527f38d9166a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 167 | a4a1dd77-2b2b-4981-84c7-d93d35f432e0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37928 | 6fee2a70-7c61-460d-b03e-a4cb1d2c5cd5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8833 | 0dd35e09-fc51-43e2-aa9d-369e9f1b6335 | 05_Retrieve_req_res.json |
| 6 | Reshop_Valid | POST api/v2/Reissue/Reshop | 200 | 9552 | dd66b12f-18a1-43e7-a119-88ee0000e77e | 06_Reshop_Valid_req_res.json |
| 7 | Eligibility_no_x-api-key | POST api/v2/Reissue/Eligibility | 401 | 133 | c98d20e7-b3fc-4ccf-9d7d-dd6632163236 | 07_Eligibility_no_x-api-key_req_res.json |
| 8 | Eligibility_invalid_x-api-key | POST api/v2/Reissue/Eligibility | 401 | 128 | 37a97da6-c6bb-4070-b216-388f48d1aef9 | 08_Eligibility_invalid_x-api-key_req_res.json |
| 9 | Eligibility_no_Client-Id | POST api/v2/Reissue/Eligibility | 401 | 135 | 05422e6e-a4c4-49f6-ac5c-ca3329c7a529 | 09_Eligibility_no_Client-Id_req_res.json |
| 10 | Eligibility_invalid_Client-Id | POST api/v2/Reissue/Eligibility | 401 | 126 | 6c5c11bc-380b-4478-a001-cb0b095aa667 | 10_Eligibility_invalid_Client-Id_req_res.json |
| 11 | Reshop_no_x-api-key | POST api/v2/Reissue/Reshop | 401 | 127 | 51ba819f-48ff-4f1b-a982-c34da1dda24f | 11_Reshop_no_x-api-key_req_res.json |
| 12 | Reshop_invalid_x-api-key | POST api/v2/Reissue/Reshop | 401 | 131 | 825d620b-4f96-4485-841f-f09bb206302f | 12_Reshop_invalid_x-api-key_req_res.json |
| 13 | Reshop_no_Client-Id | POST api/v2/Reissue/Reshop | 401 | 130 | fcd49b24-8ca3-4b33-b25f-e2998cb99d77 | 13_Reshop_no_Client-Id_req_res.json |
| 14 | Reshop_invalid_Client-Id | POST api/v2/Reissue/Reshop | 401 | 125 | 910da02a-75d2-4e95-8748-c355269be4ae | 14_Reshop_invalid_Client-Id_req_res.json |
| 15 | Reprice_no_x-api-key | POST api/v2/Reissue/Reprice | 401 | 207 | ae2c2152-9ff0-4718-bacd-a5b0c9760497 | 15_Reprice_no_x-api-key_req_res.json |
| 16 | Reprice_invalid_x-api-key | POST api/v2/Reissue/Reprice | 401 | 128 | f0c3b5ea-009f-49ec-8b8f-babf911e9125 | 16_Reprice_invalid_x-api-key_req_res.json |
| 17 | Reprice_no_Client-Id | POST api/v2/Reissue/Reprice | 401 | 131 | 156f447b-cb9d-43d5-8c75-2d4eb6c35f9e | 17_Reprice_no_Client-Id_req_res.json |
| 18 | Reprice_invalid_Client-Id | POST api/v2/Reissue/Reprice | 401 | 126 | 8da7723d-78c6-4458-86c5-3d8ecda561e6 | 18_Reprice_invalid_Client-Id_req_res.json |
| 19 | Exchange_no_x-api-key | POST api/v2/Reissue/Exchange | 401 | 206 | e9da3979-4eb5-48e3-b3d4-49624a83ee21 | 19_Exchange_no_x-api-key_req_res.json |
| 20 | Exchange_invalid_x-api-key | POST api/v2/Reissue/Exchange | 401 | 133 | 9f6204b9-9036-4316-8b58-cae5c0432abb | 20_Exchange_invalid_x-api-key_req_res.json |
| 21 | Exchange_no_Client-Id | POST api/v2/Reissue/Exchange | 401 | 132 | 1858653d-2d66-49db-876e-c65e3dc2d495 | 21_Exchange_no_Client-Id_req_res.json |
| 22 | Exchange_invalid_Client-Id | POST api/v2/Reissue/Exchange | 401 | 131 | ae99efd1-edb9-4bd0-aec2-26e458ca5b2d | 22_Exchange_invalid_Client-Id_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QOFUOD / gdsPNR "" (Book, UAE); tickets GF-722137052057(Booked)
- cleanup QOFUOD: Void 200 cid ff13ea40-b6e1-4f4a-9b52-35c303bfbefd ["722137052057:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
