# 79510_TC-RESHOP-BIZ-03 - TC-RESHOP-BIZ-03 - A Business booking can be reshopped to Economy (downgrade)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYIYTH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Economy offers returned for the Business booking | FAIL | 0/10 Economy offers (cabins: BUSINESS) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1584 | 9432aba8-9b0f-467b-abd8-3b1145133436 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5175 | 562d74f9-cc7d-4c96-b41d-732d64f3a88c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 250 | 96943a8a-88fb-4633-b062-aff5101cbe1d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40510 | 90486e49-d091-48a8-8e1c-fb6483be55f9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10120 | e75c73bb-bc72-45df-b3a6-dc75486e7ef0 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9703 | ae5fb33f-351b-43a8-9600-79c7be23ea73 | 06_Reshop_req_res.json |

## Observations

- offer 3695 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYIYTH / gdsPNR "" (Book, UAE); tickets GF-722137052403(Booked)
- cleanup OYIYTH: Void 200 cid 19737fbf-e428-4718-b918-420a50d3a9a9 ["722137052403:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
