# 79562_TC-RESHOP-BIZ-08 - TC-RESHOP-BIZ-08 - baseDifference and taxDifference equal the new offer price minus the original booking price

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-08; #66441 bug patterns: GF-BUG-02
- **Verdict: FAIL**
- HTTP 200
- PNRs: SDHJWP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | differences = new minus original on every offer | FAIL | 15/20: new 140/0 vs orig 560/360 -> diff -420/-360, got 140/0; new 2775/0 vs orig 560/360 -> diff 2215/-360, got 2775/0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1606 | 542646ac-6e78-49fd-8edd-bd40fc7565b6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5101 | 212a8294-0789-4c42-9e6e-03542e632645 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | 4a750972-dce2-416f-ac2a-2fcbfa9cb6d2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39871 | 777bbc0b-ea03-4e6f-964a-782931ecb21b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8945 | fad92c0f-72ae-4c5c-bcee-685ea2c21f19 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10696 | 9737bce5-7cc2-478f-b62c-bed5aaa52dac | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SDHJWP / gdsPNR "" (Book, UAE); tickets GF-722137052549(Booked)
- cleanup SDHJWP: Void 200 cid ed3fb141-42a5-4e3d-a228-cf1e54db8c5a ["722137052549:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
