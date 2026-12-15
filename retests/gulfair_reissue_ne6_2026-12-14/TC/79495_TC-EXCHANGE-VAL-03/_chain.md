# 79495_TC-EXCHANGE-VAL-03 - TC-EXCHANGE-VAL-03 - A missing "responseId" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | ResponseId: The ResponseId field is required.
- PNRs: OYOLWD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A missing "responseId" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052282(Booked) / after GF-722137052282(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1443 | 43e0a617-4c00-42d0-a051-af0f43bfdae3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4918 | 1536dea2-8f7b-448b-8488-284c6af424f0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | 6bb4dae9-5aed-48f9-b286-724ee90bb97b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42941 | 1a9f8d37-96fe-4fb1-bb4f-52e0150d6b66 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10212 | ed3e4cce-577d-4671-ad14-7bde8c5f547d | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10117 | 00d91225-edb1-4787-833b-13b53227b624 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10527 | 1806eaaa-f0b3-4904-a496-a371f4415aa4 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8025 | 1bcc281a-24a1-427e-83ca-d00c3db08c26 | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-03 | POST api/v2/Reissue/Exchange | 400 | 151 | ca4a9cac-c1f8-4def-b9c2-3e130047e7dc | 09_Exchange_VAL-03_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10433 | 9fdc4f42-7b56-40af-a99f-4d022964a9de | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYOLWD / gdsPNR "" (Book, UAE); tickets GF-722137052282(Booked)
- cleanup OYOLWD: Void 200 cid 602fc70c-79c7-4a07-b828-b8c6804ed609 ["722137052282:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
