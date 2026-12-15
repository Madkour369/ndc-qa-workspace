# 79609_TC-RESHOP-SEC-06 - TC-RESHOP-SEC-06 - Script, HTML-attribute and URL-scheme payloads in paxIds are not echoed in the error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-06; #66441 bug patterns: -
- **Verdict: PASS**
- script 200, attr 200, url 200
- PNRs: OYIETP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | paxIds script: not echoed, no server error | PASS | HTTP 200; echoed false |
| 2 | Reshop | Security | paxIds attr: not echoed, no server error | PASS | HTTP 200; echoed false |
| 3 | Reshop | Security | paxIds url: not echoed, no server error | PASS | HTTP 200; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1394 | ceeb7286-66ad-45ad-8346-7e8c865e9292 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5358 | f76046a9-4845-4d90-9797-ed1c3b4a6f3d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 482d1e5b-d19e-43bf-94a7-0d9300f9132d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41881 | f9b07e6d-4fd9-4fe5-84ad-97f89f607d8d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11156 | b9a2efc8-b39e-4020-b705-38f34a1eb481 | 05_Retrieve_req_res.json |
| 6 | Reshop_paxIds_script | POST api/v2/Reissue/Reshop | 200 | 10812 | 777f295e-5c37-402e-82c1-00fde1a35518 | 06_Reshop_paxIds_script_req_res.json |
| 7 | Reshop_paxIds_attr | POST api/v2/Reissue/Reshop | 200 | 13054 | e70927a8-8324-41a7-9c4a-4ec768afb730 | 07_Reshop_paxIds_attr_req_res.json |
| 8 | Reshop_paxIds_url | POST api/v2/Reissue/Reshop | 200 | 11571 | d38f110f-3c09-4b6e-8db9-d83a7715d907 | 08_Reshop_paxIds_url_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYIETP / gdsPNR "" (Book, UAE); tickets GF-722137052702(Booked), GF-722137052703(Booked)
- cleanup OYIETP: Void 200 cid 125b1f50-a015-4232-bb4d-cb4a74467803 ["722137052702:Voided","722137052703:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
