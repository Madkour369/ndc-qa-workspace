# 79488_TC-REPRICE-VAL-01 - TC-REPRICE-VAL-01 - A missing "supplier" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REPRICE-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Supplier: Select a valid Supplier
- PNRs: OYGTWY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Validation | A missing "supplier" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1314 | 0561859d-9ab0-4434-8ac9-7a463a845613 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5176 | 2ae12fee-1512-4678-8782-ccfc312f3d5a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 154 | e68db382-0660-48c8-a2cd-6b83ccf6df69 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41037 | b9b80ac2-567d-4d34-807a-a6459653ee13 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12443 | 394477d6-3a68-4039-a059-9f9170b5cddd | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10417 | b72f9d6f-132d-4309-be84-06c6cacb6a02 | 06_Reshop_req_res.json |
| 7 | Reprice_VAL-01 | POST api/v2/Reissue/Reprice | 400 | 155 | c6fe9df1-c456-4620-b3a8-95417400bd47 | 07_Reprice_VAL-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGTWY / gdsPNR "" (Book, UAE); tickets GF-722137052386(Booked)
- cleanup OYGTWY: Void 200 cid 4a97b4a1-8ba3-4ce6-bf3c-41e21396bc94 ["722137052386:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
