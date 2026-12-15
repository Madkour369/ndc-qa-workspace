# 79562_TC-RESHOP-BIZ-08 - TC-RESHOP-BIZ-08 - baseDifference and taxDifference equal the new offer price minus the original booking price

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-08; #66441 bug patterns: GF-BUG-02
- **Verdict: FAIL**
- HTTP 200
- PNRs: RRLKMV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | differences = new minus original on every offer | FAIL | 13/18: new 144/0 vs orig 594/372 -> diff -450/-372, got 144/0; new 144/0 vs orig 594/372 -> diff -450/-372, got 144/0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1993 | 02d3262d-191e-4310-a0b3-639fdc0b885a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5277 | 2ab5a791-72cc-459b-bae5-f57dff539358 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 186 | 739c18e6-0f71-4387-8d35-85d762d8bfb9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42267 | cda6d850-28c3-4893-b20a-2641a78204ba | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10937 | e6c89ac2-0cf6-4018-a5a9-fe89f37225b9 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10969 | 206b9ee1-109c-46ab-bb31-6d7c0ebbcf1e | 06_Reshop_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RRLKMV / gdsPNR "" (Book, KSA); tickets GF-722137054038(Booked)
- cleanup RRLKMV: Void 200 cid 96daf424-8fc6-44cf-99e9-795cc5253873 ["722137054038:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
