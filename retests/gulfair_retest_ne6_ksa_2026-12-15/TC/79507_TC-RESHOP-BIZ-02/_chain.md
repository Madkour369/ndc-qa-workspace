# 79507_TC-RESHOP-BIZ-02 - TC-RESHOP-BIZ-02 - Exchange penalty text uses the rulesAndPenalties format

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-02; #66441 bug patterns: GF-BUG-06
- **Verdict: FAIL**
- HTTP 200
- PNRs: PAOVWY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | every offer carries the date-change penalty in rulesAndPenalties | FAIL | 0/20 offers; priceClasses 4 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1289 | 76ccaf4f-c060-4ccf-8810-245587667623 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5404 | 27fb46c8-41c6-4a39-8d9b-565c19ac708f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 57b8ede0-477e-4457-ba91-1cf32da4c54e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42284 | 0659bc6f-41c6-4f81-a78b-525388a0fafa | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11761 | 019c5fc5-ab55-410a-a23b-732dc4dbf3ad | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12652 | 552a7ad9-b015-4c90-aa59-d4fb2459baef | 06_Reshop_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PAOVWY / gdsPNR "" (Book, KSA); tickets GF-722137053878(Booked)
- cleanup PAOVWY: Void 200 cid 2a84730b-549e-45cb-a087-8c1db2daf267 ["722137053878:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
