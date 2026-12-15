# 79532_TC-REISSUE-SEC-01 - TC-REISSUE-SEC-01 - Error responses do not expose supplier credentials or raw supplier payloads

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-01; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409/409/400
- PNRs: PBTNKU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Security | no raw supplier payload / credentials in error bodies | FAIL | Reshop 409 raw=true; Reshop 409 raw=true; Eligibility 400 raw=false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1365 | 5e240876-aa9d-4205-bb34-237a2b8c3526 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4935 | 663d6a78-5d4f-436e-8e18-50304b6bc52a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 89d48384-68fe-4576-b07d-5cbb9f5efead | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37130 | 3633bf2d-5a86-47b0-bbaa-77aa40745ddd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8456 | 5855bbd3-fd7e-42c3-8af7-89ed5fde73fe | 05_Retrieve_req_res.json |
| 6 | Reshop_D+361_SupplierError | POST api/v2/Reissue/Reshop | 409 | 8651 | fcae9b86-4ba9-44fc-b5a4-36ac9afdb3f2 | 06_Reshop_D+361_SupplierError_req_res.json |
| 7 | Reshop_ZZZ_SupplierError | POST api/v2/Reissue/Reshop | 409 | 8466 | 7936ce19-2a57-484d-8423-6a4d3b36f245 | 07_Reshop_ZZZ_SupplierError_req_res.json |
| 8 | Eligibility_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 134 | 78b437c7-cedb-4654-b0fe-e04ac11a963e | 08_Eligibility_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBTNKU / gdsPNR "" (Book, UAE); tickets GF-722137053613(Booked)
- cleanup PBTNKU: Void 200 cid 692eb75f-3245-49a9-bbea-b62676172636 ["722137053613:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
