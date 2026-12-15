# 79481_TC-RESHOP-VAL-07 - TC-RESHOP-VAL-07 - A missing "gdsPNR" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SAESJE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "gdsPNR" field is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1371 | 7bd7a6ab-73ab-47bc-8db0-f7843bd0e9c7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5074 | 16ec3d0a-b939-4fd4-adaa-5ff42ba6b552 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | 632d6609-4f07-4380-abb4-59b5537930b1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41442 | f0fe5a39-7a8d-46f2-b885-e684585f58e9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9668 | d4772be7-fd67-47a3-87e2-a60209d60482 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-07 | POST api/v2/Reissue/Reshop | 200 | 10400 | edf78847-69f8-47af-9204-98e3765b6a2e | 06_Reshop_VAL-07_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAESJE / gdsPNR "" (Book, UAE); tickets GF-722137052271(Booked)
- cleanup SAESJE: Void 200 cid 8048ae07-5682-42f3-8649-3ffe1626e64c ["722137052271:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
