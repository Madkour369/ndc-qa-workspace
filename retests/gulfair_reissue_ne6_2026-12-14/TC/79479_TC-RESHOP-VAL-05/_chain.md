# 79479_TC-RESHOP-VAL-05 - TC-RESHOP-VAL-05 - A missing "passengers" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | Passengers: Enter at least one passenger type along with its count
- PNRs: OPGGDD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "passengers" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1268 | e7833831-8812-4936-bc34-9ac59b9e259a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5214 | 888cc28e-0787-40ec-a973-7431c807b65e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | c4ad792c-6719-4103-b740-0af4d7a019cd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38779 | d541867e-2462-4a7f-ab4c-c97bfe7adb1c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9432 | e1cc72ec-8c15-4e3a-aa31-8fe60f1e3b66 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-05 | POST api/v2/Reissue/Reshop | 400 | 121 | 0660f7aa-15a9-440b-81c9-fe0b9044df53 | 06_Reshop_VAL-05_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGGDD / gdsPNR "" (Book, UAE); tickets GF-722137052382(Booked)
- cleanup OPGGDD: Void 200 cid 59d1b5ea-a1f5-4d0e-9919-b9f2da6a9797 ["722137052382:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
