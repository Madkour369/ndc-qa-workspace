# 79493_TC-EXCHANGE-VAL-01 - TC-EXCHANGE-VAL-01 - A missing "supplier" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Supplier: Select a valid Supplier
- PNRs: OXTYGE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A missing "supplier" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052301(Booked) / after GF-722137052301(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1434 | 4e2f9028-bc65-4ab1-bcc6-316007640f60 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4937 | a51736bf-42a9-434d-9169-07b71e13f0a4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 53d89520-59d2-46be-b3f3-fa45fdbe54aa | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39824 | 7174db8b-3ea0-4bb6-997b-01774fc5fac3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8993 | 5107dcc3-349a-4691-b372-e93f61f8c188 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9483 | 7b42ce38-2b33-4a28-8a4d-05b86879bd7e | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9840 | 263dca21-8c62-486f-a3d2-1a6401c6396a | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7932 | f8713550-7f2d-49f6-8b1b-01aec7c53239 | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-01 | POST api/v2/Reissue/Exchange | 400 | 170 | ae7e866a-59b3-4c78-80c2-588d56b64e90 | 09_Exchange_VAL-01_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8910 | 8e3a0576-5a40-444f-93b6-3dfa6bd4db55 | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXTYGE / gdsPNR "" (Book, UAE); tickets GF-722137052301(Booked)
- cleanup OXTYGE: Void 200 cid f29b6e79-84da-4cc0-aa47-befd5777a76e ["722137052301:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
