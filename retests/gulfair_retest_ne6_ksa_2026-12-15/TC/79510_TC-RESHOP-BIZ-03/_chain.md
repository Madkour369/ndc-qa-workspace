# 79510_TC-RESHOP-BIZ-03 - TC-RESHOP-BIZ-03 - A Business booking can be reshopped to Economy (downgrade)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PALBJX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Economy offers returned for the Business booking | FAIL | 0/8 Economy offers (cabins: BUSINESS) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2130 | f162c91a-e94c-4d76-9c03-8a4ae96b8a14 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5356 | ceac1025-b084-49d9-9502-39855d701cf9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | 54ce445d-1f25-4376-baed-2129c9bce903 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45110 | b1d8dead-5d19-4f00-a989-51ce20d516d5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10418 | e7d06cb2-4516-4244-af28-278e9a95cf4f | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11526 | 8cd13903-d290-4848-9b78-80e8e67e09bf | 06_Reshop_req_res.json |

## Observations

- offer 3792 SAR BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PALBJX / gdsPNR "" (Book, KSA); tickets GF-722137053884(Booked)
- cleanup PALBJX: Void 200 cid 6822a36a-08aa-4dab-9a81-c73e4db68cc2 ["722137053884:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
