# 79480_TC-RESHOP-VAL-06 - TC-RESHOP-VAL-06 - A missing "pnr" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | NotEmptyValidator: PNR is required.
- PNRs: OXDCUC (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "pnr" field is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1263 | 74c5753f-c84b-414a-8f53-e09c909c7fd9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4994 | 1e667ecd-e48c-41f9-9bbc-4e926196ef17 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | a2a5fc00-9fa0-46e8-8cae-473fe30f198d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42114 | 9d92d731-67e9-431c-a139-0ce42d04d629 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10137 | b667607e-fd4e-4801-b183-c4aa2bdcca78 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-06 | POST api/v2/Reissue/Reshop | 400 | 129 | aab8f375-a335-4e8f-9b4f-3c26d9c4d4f1 | 06_Reshop_VAL-06_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXDCUC / gdsPNR "" (Book, UAE); tickets GF-722137052381(Booked)
- cleanup OXDCUC: Void 200 cid 82492bfe-c72d-4cf5-857f-9cbf0210a19c ["722137052381:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
