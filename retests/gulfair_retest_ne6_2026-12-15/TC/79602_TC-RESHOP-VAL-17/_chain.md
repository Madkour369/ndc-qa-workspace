# 79602_TC-RESHOP-VAL-17 - TC-RESHOP-VAL-17 - A numeric supplier value is rejected and never routes to another supplier

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-17; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 409 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupported: SabreNdc does not exists
- PNRs: RZTSAY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A numeric supplier value is rejected and never routes to another supplier | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SabreNdc does not exists |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1267 | a0c6bfa4-9f24-4fb6-a7ca-4a476b75601c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4813 | 3a907b30-fd34-410b-9210-6ce4eeafe8d6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 8d186a66-885f-4868-9ca4-83cede8412e0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39264 | 138f6e4e-89c4-4251-965e-586c9386d0f2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9296 | 0a7c2452-39bf-45f6-86f5-70846cf101f3 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-17 | POST api/v2/Reissue/Reshop | 409 | 122 | 01a8f84e-47cb-413c-9a5c-cb8c8285725a | 06_Reshop_VAL-17_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RZTSAY / gdsPNR "" (Book, UAE); tickets GF-722137053701(Booked)
- cleanup RZTSAY: Void 200 cid d2270381-26fc-48ae-a7e1-0af7bd56c256 ["722137053701:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
