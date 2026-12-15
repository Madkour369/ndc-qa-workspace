# 79510_TC-RESHOP-BIZ-03 - TC-RESHOP-BIZ-03 - A Business booking can be reshopped to Economy (downgrade)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RZAPBS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Economy offers returned for the Business booking | FAIL | 0/10 Economy offers (cabins: BUSINESS) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1423 | a5b4fc90-22c2-488d-ae2c-05f25b7ea34d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6059 | 1994d904-313e-4f3b-845f-28b046e344d2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 190 | 6de61cff-ff9f-4d0a-947e-474362004700 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40021 | 933b2595-c5c7-44e6-a11c-0a3266a378ed | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8606 | 7c0ae168-cdba-430a-b5ed-9d56e0c6a749 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10569 | 33fff65d-d37c-4d80-aab4-413d4377927d | 06_Reshop_req_res.json |

## Observations

- offer 3695 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RZAPBS / gdsPNR "" (Book, UAE); tickets GF-722137053488(Booked)
- cleanup RZAPBS: Void 200 cid 7d140b2f-afe1-47be-8ec5-06fa2f142acd ["722137053488:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
