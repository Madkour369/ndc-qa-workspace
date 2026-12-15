# 79466_TC-ELIG-VAL-01 - TC-ELIG-VAL-01 - A missing "supplier" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Supplier: Select a valid Supplier
- PNRs: OYVVZK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "supplier" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1323 | 3133029c-bea3-4b80-97e9-fc4acc6244e1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5143 | 1efe9ba0-12e9-4850-a08c-f3287ae75285 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | 5bd6d3ca-4509-44d0-919d-49c65ba5c0e8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41781 | 549fdf1d-5bce-4e8d-866b-6b2cab656611 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9975 | 36b7569f-bcba-48df-b30c-da111de90dc8 | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-01 | POST api/v2/Reissue/Eligibility | 400 | 120 | 74b3383a-46be-4154-b71f-206bbc88410e | 06_Eligibility_VAL-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYVVZK / gdsPNR "" (Book, UAE); tickets GF-722137052380(Booked)
- cleanup OYVVZK: Void 200 cid 1a382e68-5ff1-4175-aede-105a0c8b22d5 ["722137052380:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
