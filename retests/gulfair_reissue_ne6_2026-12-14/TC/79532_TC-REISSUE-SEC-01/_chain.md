# 79532_TC-REISSUE-SEC-01 - TC-REISSUE-SEC-01 - Error responses do not expose supplier credentials or raw supplier payloads

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-01; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409/409/400
- PNRs: OZRFTQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Security | no raw supplier payload / credentials in error bodies | FAIL | Reshop 409 raw=true; Reshop 409 raw=true; Eligibility 400 raw=false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1351 | 37613fe0-e6e8-4b4f-9f17-6e4c84020689 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5109 | bab863a3-f1a0-49b9-b5db-0bdd9b72db05 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 01386725-3f26-4085-9103-069caafe5934 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41162 | 1f0cdb7c-b9b8-46e1-98d9-3e1cefbcb22d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11636 | a0dd39d6-7f21-4a17-8578-b14c971f54cb | 05_Retrieve_req_res.json |
| 6 | Reshop_D+361_SupplierError | POST api/v2/Reissue/Reshop | 409 | 9443 | 874687c0-44ef-44e9-938e-94c16c8d3d79 | 06_Reshop_D+361_SupplierError_req_res.json |
| 7 | Reshop_ZZZ_SupplierError | POST api/v2/Reissue/Reshop | 409 | 11515 | 494b9302-cbf1-4565-9871-48a21318f6c1 | 07_Reshop_ZZZ_SupplierError_req_res.json |
| 8 | Eligibility_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 133 | 4915cb92-309c-443a-b69e-7e088a5c97ed | 08_Eligibility_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZRFTQ / gdsPNR "" (Book, UAE); tickets GF-722137052527(Booked)
- cleanup OZRFTQ: Void 200 cid 13019d6e-693d-4d82-a4be-fb16eac4a315 ["722137052527:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
