# 79616_TC-RESHOP-SEC-09 - TC-RESHOP-SEC-09 - An oversized request body and oversized arrays are rejected without a server error or a hang

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/409
- PNRs: OPZXJU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | 5 MB body: rejected (4xx) within 60 s, no 5xx | FAIL | HTTP 200 16827 ms  |
| 2 | Reshop | Security | 5000-entry searchCriteria: rejected (4xx) within 60 s, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 5000 journeys but the booking has only 1. 4998 ms  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1426 | 890044c5-d394-4dc6-a5a0-3038550565fd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4849 | 65319a2d-91e1-49fd-8565-80d016fd0b45 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 150 | 2deb8357-53e9-49cf-8b85-e6217f2aa83c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46299 | 0db44be3-a503-4642-9b79-571d8976074c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9718 | 956d4e5d-f507-4d58-8c19-b65b3ade9374 | 05_Retrieve_req_res.json |
| 6 | Reshop_5MB_body | POST api/v2/Reissue/Reshop | 200 | 16827 | 2d47c83f-38a2-4f07-8a2f-120ea3e82bfb | 06_Reshop_5MB_body_req_res.json |
| 7 | Reshop_5000_searchCriteria | POST api/v2/Reissue/Reshop | 409 | 4998 | 84dcf728-9c55-44f5-9304-f15bf4529b4d | 07_Reshop_5000_searchCriteria_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPZXJU / gdsPNR "" (Book, UAE); tickets GF-722137052595(Booked)
- cleanup OPZXJU: Void 200 cid eddaa78e-fb5f-47eb-842f-56b3684d1eed ["722137052595:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
