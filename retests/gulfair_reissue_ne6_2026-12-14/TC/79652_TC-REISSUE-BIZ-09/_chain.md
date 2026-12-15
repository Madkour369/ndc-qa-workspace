# 79652_TC-REISSUE-BIZ-09 - TC-REISSUE-BIZ-09 - A passenger split creates a new PNR once the split flag exists

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-09; #66441 bug patterns: -
- **Verdict: BLOCKED**
- Waiting for the split feature on Gulf Air (case says: expect BLOCKED until the flag exists). Eligibility {"isChangeable":true}: no isSplitSupported flag.
- PNRs: OYXUTQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Business Rule | split availability flag present | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2119 | 3a580c35-a424-4fb3-91ee-dd004dd26a60 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5286 | 69b0ee94-1467-43f5-a0cc-9b4bc3f91b4b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 7bd599af-0edb-44ed-8e1c-2d84780cb3dc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42510 | 282c688b-6658-4de5-ac8d-45eb961834f1 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10516 | 2078340b-ffb2-461f-8306-773cedbcaf7f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4064 | c974079c-e8aa-41f1-86f3-06b9d3d6879d | 06_Eligibility_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYXUTQ / gdsPNR "" (Book, UAE); tickets GF-722137052666(Booked), GF-722137052667(Booked)
- cleanup OYXUTQ: Void 200 cid 0d2d90c5-8691-475d-bbac-9f1b80a9213e ["722137052666:Voided","722137052667:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
