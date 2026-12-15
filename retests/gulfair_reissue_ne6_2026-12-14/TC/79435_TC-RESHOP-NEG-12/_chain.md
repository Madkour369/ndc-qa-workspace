# 79435_TC-RESHOP-NEG-12 - TC-RESHOP-NEG-12 - A past travel date is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | SearchCriteriaDateInPast: Each SearchCriteria date must be today or later.
- PNRs: SJUQHR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | A past travel date is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1430 | 9a032f03-3b80-46f9-a2eb-ffbe6c6fed08 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5229 | bde2ace9-f6b9-4ed5-b0a2-05f9a238a5ef | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 218 | c70c444a-34fb-41f0-8aeb-6d30d1c0b77a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40244 | 537fdbdd-f0cb-45f6-aaaf-ae4b5e64cc7a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10616 | d1b95427-8e1a-439c-a5ce-58308362e7f5 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-12 | POST api/v2/Reissue/Reshop | 400 | 139 | c7c4e8de-cda3-4be0-921e-ebce8462b4f4 | 06_Reshop_NEG-12_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SJUQHR / gdsPNR "" (Book, UAE); tickets GF-722137052242(Booked)
- cleanup SJUQHR: Void 200 cid b97d97e1-c258-49ac-bc73-f19ff0d92ca9 ["722137052242:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
