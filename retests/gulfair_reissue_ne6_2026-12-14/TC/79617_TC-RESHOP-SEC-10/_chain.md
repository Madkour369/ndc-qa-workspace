# 79617_TC-RESHOP-SEC-10 - TC-RESHOP-SEC-10 - Deeply nested JSON is rejected without a server error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-10; #66441 bug patterns: -
- **Verdict: PASS**
- 400/400
- PNRs: OZXVEV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | 2000 nested objects: rejected (4xx), no 5xx | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.x: The maximum configured depth of 32 has been exceeded. Cannot read next JSON object. Path: $.x / LineNumber: 0 / BytePositionInLine: 487. |
| 2 | Reshop | Security | 2000 nested arrays: rejected (4xx), no 5xx | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.y: The maximum configured depth of 32 has been exceeded. Cannot read next JSON array. Path: $.y / LineNumber: 0 / BytePositionInLine: 363. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1435 | 9d2924d6-d1f2-4627-b57b-0b7e9c486396 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5133 | 39835572-246f-4c93-88f7-050a1b61c505 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 5a208ba3-e531-42d8-9f32-ac90e3799fdd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40405 | 1fedf125-a0c1-445a-81ae-3a88b39ce2e6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9539 | a3a85ebe-9033-4d35-b92d-75de72453bf6 | 05_Retrieve_req_res.json |
| 6 | Reshop_Nested2000_objects | POST api/v2/Reissue/Reshop | 400 | 163 | ca1fd19b-b6c8-464d-88e5-67d56a31c1e1 | 06_Reshop_Nested2000_objects_req_res.json |
| 7 | Reshop_Nested2000_arrays | POST api/v2/Reissue/Reshop | 400 | 165 | ef46c8de-fac6-4708-87d2-c7420100bb14 | 07_Reshop_Nested2000_arrays_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZXVEV / gdsPNR "" (Book, UAE); tickets GF-722137052616(Booked)
- cleanup OZXVEV: Void 200 cid b9cccdf8-ec52-4286-aee9-a9bd3e86e3b5 ["722137052616:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
