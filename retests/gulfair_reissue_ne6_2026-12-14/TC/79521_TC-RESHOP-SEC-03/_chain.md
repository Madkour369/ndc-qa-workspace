# 79521_TC-RESHOP-SEC-03 - TC-RESHOP-SEC-03 - Reshop with a missing or invalid Client-Id returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: SFBXKD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | Client-Id removed -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Reshop | Security | Client-Id "Unknown-Client" -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1306 | 71d880ec-35fd-4328-83e7-aa5cc1cae30c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5076 | 5362729e-0821-4768-9ba0-d389aaccaefc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | 9ce258cf-2b18-4ec1-9181-216a3478ea48 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42638 | 6e499388-7abd-4c9b-aba6-0a065a5bdabf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9437 | 5b55c59b-9a4b-4221-a287-e0408e91c11e | 05_Retrieve_req_res.json |
| 6 | Reshop_NoClientId | POST api/v2/Reissue/Reshop | 401 | 124 | bc8d7250-9ab9-4a0c-aff7-8507c25c839d | 06_Reshop_NoClientId_req_res.json |
| 7 | Reshop_UnknownClientId | POST api/v2/Reissue/Reshop | 401 | 131 | b1700382-7add-444b-950f-ec60f66022f6 | 07_Reshop_UnknownClientId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFBXKD / gdsPNR "" (Book, UAE); tickets GF-722137052526(Booked)
- cleanup SFBXKD: Void 200 cid 0450e07c-74c7-44fd-94f1-29fb577cdda8 ["722137052526:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
