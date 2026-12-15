# 79552_TC-REISSUE-REG-03 - TC-REISSUE-REG-03 - Void of a never-reissued ticket is unchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SKWUEV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Regression | Void 200 and tickets voided | PASS | HTTP 200; after HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1568 | 63b89848-d321-434d-8200-c09c7189f1bb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5026 | 318dc197-6869-4e48-a67c-a7da31c360f3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | 8ed0254a-b59d-4f13-bb38-23a4ca6a9b7e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41032 | 7c509098-4dfc-4df2-896e-80d87d6abb37 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10868 | a5e4b4c7-991b-4d15-8486-277c3a7f53f5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10392 | c1aa5310-7996-43e1-8f57-78cc9bc46a0b | 06_Retrieve_BeforeVoid_req_res.json |
| 7 | Void | POST api/v2/FlightBooking/Void | 200 | 6834 | d94ac754-8a02-4025-a057-ff40f4d21e19 | 07_Void_req_res.json |
| 8 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 5714 | 84a86c9f-ce8e-46bf-b524-078058d2ef95 | 08_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKWUEV / gdsPNR "" (Book, UAE); tickets GF-722137052437(Booked)
- cleanup SKWUEV: Void 200 cid d94ac754-8a02-4025-a057-ff40f4d21e19 ["722137052437:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
