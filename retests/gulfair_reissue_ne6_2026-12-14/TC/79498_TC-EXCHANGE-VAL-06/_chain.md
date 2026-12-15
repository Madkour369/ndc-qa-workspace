# 79498_TC-EXCHANGE-VAL-06 - TC-EXCHANGE-VAL-06 - A credentialsSelector different from the one used in Reprice is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop.
- PNRs: OYNJKK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A credentialsSelector different from the one used in Reprice is rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop. |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052387(Booked) / after GF-722137052387(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1409 | b652347b-3555-4c6f-9dfc-fb8ecfb12310 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5135 | fa49fb41-594c-4256-9154-288a7f46ac7d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 24670efe-8585-4f10-8314-5bb35ff6cb4a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43045 | e736d531-f978-44ec-a9a9-f0cf9cb2f476 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9433 | 1a890c98-1791-4bda-b918-cdb6d5d52b8d | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9616 | f7630332-58b1-4253-90a9-da4e79014b9f | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9691 | eb6f6ef1-bc45-45ec-8502-98b7e4c401c0 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7674 | 2b762a36-3c00-448e-a7fc-d40a666ae33c | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-06 | POST api/v2/Reissue/Exchange | 409 | 162 | 7c47b325-5ea8-436b-8a9c-477e4214dfa9 | 09_Exchange_VAL-06_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10570 | 7e67bdfb-3b61-4283-8057-95f1976e52ca | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNJKK / gdsPNR "" (Book, UAE); tickets GF-722137052387(Booked)
- cleanup OYNJKK: Void 200 cid 89b06fc9-3c5b-456f-9422-bb1cf8098888 ["722137052387:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
