# 79490_TC-REPRICE-VAL-03 - TC-REPRICE-VAL-03 - A missing "responseId" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REPRICE-VAL-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | ResponseId: The ResponseId field is required.
- PNRs: OOIJSV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Validation | A missing "responseId" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1588 | caf2b7d0-b5d3-4986-bfaf-a6e4b536df7b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5142 | 528da199-b8d1-4c9c-a8da-1a4fe93647cd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | c389bf2b-11b3-4994-9a84-bd87be308ccb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39792 | efe5bb6f-1deb-4034-980f-7c894bd02357 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9179 | acbced46-00f0-4e5d-be90-162913846139 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10775 | be85695b-1a63-4bb6-abd9-e00064a9a90f | 06_Reshop_req_res.json |
| 7 | Reprice_VAL-03 | POST api/v2/Reissue/Reprice | 400 | 153 | 3c643b33-d690-44aa-a7f6-21336e30562a | 07_Reprice_VAL-03_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOIJSV / gdsPNR "" (Book, UAE); tickets GF-722137052275(Booked)
- cleanup OOIJSV: Void 200 cid 1f1f5bef-f6c1-41c0-a5c7-63d9b9c18e4d ["722137052275:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
