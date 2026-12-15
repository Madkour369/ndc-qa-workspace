# 79503_TC-RESHOP-BIZ-01 - TC-RESHOP-BIZ-01 - Every Reshop offer has isRepriceRequired = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPEUPA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | isRepriceRequired = true on every offer | PASS | 0/20 offers without it (values: true) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1463 | ecf194f5-566d-44c2-a287-ffb43688a255 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5205 | 9bf4b77f-5d2b-4071-901a-ba4e9ccec369 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 190 | af31331b-54df-49e0-a50d-ea0e8cfa0778 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41051 | eb0a85f3-db1e-4f9b-99d4-54ed61c22d41 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10600 | 86d47f39-55fe-4419-82d4-769878a228ab | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10552 | c8454def-81d5-4dd9-a41c-61f2a08bde47 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPEUPA / gdsPNR "" (Book, UAE); tickets GF-722137052288(Booked)
- cleanup OPEUPA: Void 200 cid 42b87971-22db-4a0f-a083-6c78b08eb785 ["722137052288:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
