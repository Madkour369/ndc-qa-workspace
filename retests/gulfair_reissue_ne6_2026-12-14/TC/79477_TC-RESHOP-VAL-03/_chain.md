# 79477_TC-RESHOP-VAL-03 - TC-RESHOP-VAL-03 - A missing "searchCriteria[0].destination" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SearchCriteria[0].Destination: The Destination field is required.
- PNRs: OYFDVG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "searchCriteria[0].destination" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Destination: The Destination field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1522 | cd59d64c-8db5-4bed-8f07-f0a6b5915140 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5104 | 02232ffa-0c09-43cc-99bc-583535f7b957 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 149 | e553aeef-b6f9-4bed-b896-9b097945a89b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40378 | 87fd5247-13f4-4d83-8120-8b80905a9d83 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10467 | de237f62-079d-4500-9856-0e4ad8e41d7f | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-03 | POST api/v2/Reissue/Reshop | 400 | 119 | ae5d88bd-9623-47a4-ad04-63ef47158369 | 06_Reshop_VAL-03_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFDVG / gdsPNR "" (Book, UAE); tickets GF-722137052279(Booked)
- cleanup OYFDVG: Void 200 cid db1a5302-7d9c-4d3d-8d86-06d917bf0a43 ["722137052279:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
