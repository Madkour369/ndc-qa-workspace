# 79602_TC-RESHOP-VAL-17 - TC-RESHOP-VAL-17 - A numeric supplier value is rejected and never routes to another supplier

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-17; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 409 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupported: SabreNdc does not exists
- PNRs: ROCIZF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A numeric supplier value is rejected and never routes to another supplier | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SabreNdc does not exists |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1410 | 94ea5c47-f505-46b5-a731-009a4094dcac | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5222 | 1b18fcc1-d8ad-49af-8a87-67c44e4d2844 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 46512bc3-54fc-4106-9d49-78e53bc29d06 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40087 | dbc4a22b-8dad-494d-a763-6f8770c3e2bd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9099 | 4573a06d-d487-494c-aa94-7c6e77bb2534 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-17 | POST api/v2/Reissue/Reshop | 409 | 124 | c79109c5-d9bd-4314-b90c-0b0d13474d74 | 06_Reshop_VAL-17_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROCIZF / gdsPNR "" (Book, KSA); tickets GF-722137053896(Booked)
- cleanup ROCIZF: Void 200 cid 53ad5849-7d56-45bc-b9b1-50e96ebbd717 ["722137053896:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
