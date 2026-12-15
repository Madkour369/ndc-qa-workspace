# 79459_TC-RESHOP-BND-09 - TC-RESHOP-BND-09 - An impossible calendar date (2027-02-30) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-09; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | request: The request field is required. | $.searchCriteria[0].date: The JSON value could not be converted to System.DateTime. Path: $.searchCriteria[0].date | LineNumber: 0 | BytePositionInLine: 272.
- PNRs: OOTLNX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | An impossible calendar date (2027-02-30) is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.searchCriteria[0].date: The JSON value could not be converted to System.DateTime. Path: $.searchCriteria[0].date / LineNumber: 0 / BytePositionInLine: 272. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2339 | c2dabcac-9f80-4d70-957a-5858fe820eee | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4943 | e397fbf0-476b-495f-bc57-57a46e071aaf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 233 | 17f37c07-48b9-43bf-9a11-e08c3efcad40 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41586 | 43fa3c8b-a78b-4081-821f-093c60d09059 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10949 | aac2aa5f-d739-4073-b9f2-bae79c7e2d17 | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-09 | POST api/v2/Reissue/Reshop | 400 | 131 | a0f0507b-3ad8-4bdc-8975-1c0374180bd4 | 06_Reshop_BND-09_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOTLNX / gdsPNR "" (Book, UAE); tickets GF-722137052251(Booked)
- cleanup OOTLNX: Void 200 cid 609d1b4a-bbd9-4b3e-b20e-f7ff2f3766cc ["722137052251:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
