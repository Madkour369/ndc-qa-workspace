# 79453_TC-RESHOP-BND-03 - TC-RESHOP-BND-03 - An empty passengers array is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Passengers: Enter at least one passenger type along with its count
- PNRs: OYWDHI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | An empty passengers array is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1272 | 15a2eecf-d76d-4eab-8298-5860d9aa259a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5236 | 4f53fc57-f32f-44d5-b751-8121ea932c4b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 3d16087e-cbcb-4360-aada-2b1e99bab842 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40533 | de25353d-cf16-45de-990c-cefd24772916 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10050 | 21582e62-b939-4a92-ac16-cf3cd004d0a4 | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-03 | POST api/v2/Reissue/Reshop | 400 | 123 | aaf70fa9-a2ad-45a9-84bf-ecb438102cf5 | 06_Reshop_BND-03_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYWDHI / gdsPNR "" (Book, UAE); tickets GF-722137052368(Booked)
- cleanup OYWDHI: Void 200 cid 4fa35ea7-1b8e-4151-b778-1456daaba2c9 ["722137052368:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
