# 79607_TC-REISSUE-VAL-01 - TC-REISSUE-VAL-01 - Every Reissue response, success or error, carries a unique correlation id (and errors a TransactionId)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REISSUE-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- 5/5
- PNRs: OPGDAY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Validation | every response echoes its own (unique) correlation id | PASS | 5/5 echoed |
| 2 | Reissue | Validation | every error body carries a TransactionId | PASS | 400 keys status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 409 keys Status,TransactionId,ErrorCode,ErrorMessage,Context |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1324 | 5372d45f-60ca-46ab-9c40-d56156e2c978 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5135 | 01e622cc-4711-451d-88f8-33b641d31fc0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | f31ea62d-b25c-4d9b-a92d-22dec75e28e1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39753 | 9c1ddd60-0ed7-4c93-a5cb-3e1e4b40e0aa | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11450 | f133fa00-f285-4482-ac46-3865d88ee57d | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3959 | f4d7a5c6-3876-45ef-8fb9-b7071c62dc53 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13225 | 153c675d-af5d-4c00-9bad-8d24a56a610d | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8967 | 8342f65f-c39b-4475-9118-5457e1a32e5b | 08_Reprice_req_res.json |
| 9 | Reshop_Error | POST api/v2/Reissue/Reshop | 400 | 124 | 9d2e459c-c51a-42dd-b682-728703910efb | 09_Reshop_Error_req_res.json |
| 10 | Reprice_Error | POST api/v2/Reissue/Reprice | 409 | 136 | e58e572a-4b6b-4113-91f4-3918f7f987dc | 10_Reprice_Error_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGDAY / gdsPNR "" (Book, UAE); tickets GF-722137052473(Booked)
- cleanup OPGDAY: Void 200 cid 93a68197-25cb-436b-bf85-1d657832a21a ["722137052473:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
