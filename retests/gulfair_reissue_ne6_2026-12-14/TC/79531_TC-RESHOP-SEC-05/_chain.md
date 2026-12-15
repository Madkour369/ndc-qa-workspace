# 79531_TC-RESHOP-SEC-05 - TC-RESHOP-SEC-05 - Injection payloads in origin, destination and pnr are rejected safely

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-05; #66441 bug patterns: -
- **Verdict: PASS**
- origin 400, destination 400, pnr 400
- PNRs: SMFBQV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | origin: rejected (4xx), not echoed, clean error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code.; echoed false; raw/stack false |
| 2 | Reshop | Security | destination: rejected (4xx), not echoed, clean error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Destination: Destination must be a 3-letter IATA airport/city code.; echoed false; raw/stack false |
| 3 | Reshop | Security | pnr: rejected (4xx), not echoed, clean error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters; echoed false; raw/stack false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1464 | facd56cb-65c8-46e0-9336-147bded1a9f9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5184 | 5eb1b3e3-7fdb-427d-bd80-7bcedb7abcbe | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | 6e6432e8-a9d0-4d78-867c-051738ae4472 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41534 | 8754a8d4-ba29-4283-bada-a8d9360421fe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10864 | 7f4d3e60-052e-4f5d-ac41-36047254caa7 | 05_Retrieve_req_res.json |
| 6 | Reshop_Injection_origin | POST api/v2/Reissue/Reshop | 400 | 135 | cb6a644b-51db-48f0-8950-96795b14453f | 06_Reshop_Injection_origin_req_res.json |
| 7 | Reshop_Injection_destination | POST api/v2/Reissue/Reshop | 400 | 125 | d5f246a7-78de-4d62-b967-b4f79cbaf04b | 07_Reshop_Injection_destination_req_res.json |
| 8 | Reshop_Injection_pnr | POST api/v2/Reissue/Reshop | 400 | 124 | 43a6d57c-0556-44b9-90a2-3af4abf0cb66 | 08_Reshop_Injection_pnr_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMFBQV / gdsPNR "" (Book, UAE); tickets GF-722137052423(Booked)
- cleanup SMFBQV: Void 200 cid bf484446-98fa-4c2e-9867-89cc791b35f8 ["722137052423:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
