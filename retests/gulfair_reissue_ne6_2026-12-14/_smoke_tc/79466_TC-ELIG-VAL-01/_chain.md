# 79466_TC-ELIG-VAL-01 - TC-ELIG-VAL-01 - A missing "supplier" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Supplier: Select a valid Supplier
- PNRs: OYETMI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "supplier" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1999 | 14252df9-c625-42e2-97b3-084ec07d6b14 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5118 | b7a263c2-c3a4-4520-a9aa-a13df22fbd8e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 185 | 9701a8f1-a957-408d-958e-ce5ffa199c88 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38079 | 966ddcfa-859a-4cc8-af68-5e926ced7dc5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9155 | 0361698e-0b41-4853-9c28-79bebaf90b7d | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-01 | POST api/v2/Reissue/Eligibility | 400 | 213 | 7dd477f7-32c2-4bd8-bb47-0e34477e518d | 06_Eligibility_VAL-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYETMI / gdsPNR "" (Book, UAE); tickets GF-722137052200(Booked)
- cleanup OYETMI: Void 200 cid 54e8f235-2f28-4bbe-8957-71f269ce14f3 ["722137052200:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
