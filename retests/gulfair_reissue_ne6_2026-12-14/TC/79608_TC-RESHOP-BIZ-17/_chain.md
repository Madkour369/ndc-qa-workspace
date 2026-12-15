# 79608_TC-RESHOP-BIZ-17 - TC-RESHOP-BIZ-17 - Reshop returns the same flights as V2 Search for the same route, date and passengers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-17; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZQFAF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | same set of flights | PASS | reshop 501@2027-01-20T07:45 505@2027-01-20T12:50 509@2027-01-20T19:00 511@2027-01-20T21:20 513@2027-01-20T23:35 / search 501@2027-01-20T07:45 505@2027-01-20T12:50 509@2027-01-20T19:00 511@2027-01-20T21:20 513@2027-01-20T23:35 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1829 | c8349639-86e1-43d6-9d54-844d771eb4b6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5116 | 13624880-5d33-49d7-b9dd-c23f0f046670 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 277cdcab-d3ba-4b09-8e70-408ceba8e95f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39233 | 7e26c1ba-fb0f-4f56-b113-48c0923b7feb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10721 | 321b5b27-c33e-4166-84d8-e541d81bfc2b | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12410 | 41cc5d6d-e034-46a6-a14e-16a9e6da6b4b | 06_Reshop_req_res.json |
| 7 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1280 | 09ddd14c-8d3a-4d47-81c2-95d8adc27022 | 07_Search_SameDay_Reference_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZQFAF / gdsPNR "" (Book, UAE); tickets GF-722137052470(Booked)
- cleanup OZQFAF: Void 200 cid 891f653d-e78d-4172-9e4d-23d9b70352d8 ["722137052470:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
