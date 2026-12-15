# 79559_TC-RESHOP-BIZ-05 - TC-RESHOP-BIZ-05 - modifyPrice totals reconcile: baseDifference + taxDifference + penalty = totalPayable

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYDISA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | reconciles on every offer | PASS | all 20 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1463 | 3b0999e4-7489-4c51-ac90-a86e5fb13dff | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4937 | a0e6f30f-a186-42cf-83e6-1b1e2f2ff387 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | bf0247eb-fce1-4d08-893a-47688d59d293 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40339 | bbf346d5-989c-46bd-9f07-a5cc0b0f0c73 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9655 | 98c02d45-3b12-4f73-a006-ada972040302 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10246 | abbc429c-c479-4f6e-9c25-a291cd9055c8 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDISA / gdsPNR "" (Book, UAE); tickets GF-722137052453(Booked)
- cleanup OYDISA: Void 200 cid 91cc33fc-e492-477c-bed9-656f1f0e3217 ["722137052453:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
