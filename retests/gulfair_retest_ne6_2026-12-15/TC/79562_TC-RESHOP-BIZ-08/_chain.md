# 79562_TC-RESHOP-BIZ-08 - TC-RESHOP-BIZ-08 - baseDifference and taxDifference equal the new offer price minus the original booking price

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-08; #66441 bug patterns: GF-BUG-02
- **Verdict: FAIL**
- HTTP 200
- PNRs: RWWKQL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | differences = new minus original on every offer | FAIL | 15/20: new 140/0 vs orig 560/360 -> diff -420/-360, got 140/0; new 2430/345 vs orig 560/360 -> diff 1870/-15, got 2430/345 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1441 | 7fd76c15-72cd-4dd2-b875-d7b755864351 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4972 | 9b76faa3-9700-4e56-9a62-3c2b1faf40ef | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 221 | a82c0f5f-f507-4388-bcce-b6a9e29a5981 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43392 | 052c8831-3079-4983-8db6-e8898cfb40cf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10258 | 18189358-927b-4106-a1f1-80eb75f811c1 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9901 | 31f958df-d83b-4693-8e9c-bfefcafad774 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RWWKQL / gdsPNR "" (Book, UAE); tickets GF-722137053494(Booked)
- cleanup RWWKQL: Void 200 cid 0ca2ce25-01f1-4321-a6e3-c140217db3db ["722137053494:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
