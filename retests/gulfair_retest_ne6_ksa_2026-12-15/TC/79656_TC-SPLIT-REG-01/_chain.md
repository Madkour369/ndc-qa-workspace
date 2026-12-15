# 79656_TC-SPLIT-REG-01 - TC-SPLIT-REG-01 - A supplier without split support returns isSplitSupported = false

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Regression; #66441 test cases: TC-SPLIT-REG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- {"isChangeable":true}
- PNRs: RQYNFS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Regression | isChangeable = true and isSplitSupported = false (DTO rev 3) | FAIL | HTTP 200 {"isChangeable":true} (isSplitSupported absent) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1278 | 52a1d09f-bb84-4788-8f42-7203f61f2ea3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5428 | 3bdf28cd-c872-4841-8049-ebc0285df7ee | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 6dad15d5-6c60-4b13-9665-f46d67dc45ac | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45047 | ad731fbf-0720-41cb-8a71-20f7dacf9985 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10617 | b7768988-49ae-4e78-aed5-194b7a5bbcf7 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4133 | adb097d8-95b8-45d7-83b4-3e34e3953651 | 06_Eligibility_req_res.json |

## Observations

- offer 1932 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RQYNFS / gdsPNR "" (Book, KSA); tickets GF-722137053888(Booked), GF-722137053889(Booked)
- cleanup RQYNFS: Void 200 cid 93f61167-4ef1-43c8-983d-644d0f3cc1d9 ["722137053888:Voided","722137053889:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
