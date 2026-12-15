# 79624_TC-RESHOP-SEC-14 - TC-RESHOP-SEC-14 - Hostile Client-Id values are rejected and not echoed

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-14; #66441 bug patterns: -
- **Verdict: PASS**
- script 401, long 401, sqli 401
- PNRs: SMVIWF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | Client-Id script: rejected (401/400), not echoed | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header; echoed false |
| 2 | Reshop | Security | Client-Id long: rejected (401/400), not echoed | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header; echoed false |
| 3 | Reshop | Security | Client-Id sqli: rejected (401/400), not echoed | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1341 | 4a131c1e-34c8-4d4f-b6d1-7fb8f3662a5e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5037 | ab2330e8-bfc9-4ea6-b5c3-98cf9485181c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | ea4f153e-775e-4306-998f-b9f915365f19 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42401 | ce1b3317-d0b7-4a9f-b437-01d2fb2a8267 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9154 | 5b2aa704-5c29-415f-b367-11ce6aec5b31 | 05_Retrieve_req_res.json |
| 6 | Reshop_ClientId_script | POST api/v2/Reissue/Reshop | 401 | 127 | 749864d9-afd8-4fb0-b8f9-b1d03353aade | 06_Reshop_ClientId_script_req_res.json |
| 7 | Reshop_ClientId_long | POST api/v2/Reissue/Reshop | 401 | 159 | 4dc86fcb-7f36-4abd-b648-590bbd42ff0a | 07_Reshop_ClientId_long_req_res.json |
| 8 | Reshop_ClientId_sqli | POST api/v2/Reissue/Reshop | 401 | 124 | 52e0b6d0-53ed-4920-80f8-e37bc3494cb3 | 08_Reshop_ClientId_sqli_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMVIWF / gdsPNR "" (Book, UAE); tickets GF-722137052482(Booked)
- cleanup SMVIWF: Void 200 cid 8b16b81c-7eee-4707-bb2c-6f5aa875628d ["722137052482:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
