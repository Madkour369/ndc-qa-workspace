# TC-RI-SEARCH-POS-11 - TC-RI-SEARCH-POS-11 - A combined date, destination and booking-class change in one request returns options that satisfy all three

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYVUVU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Business offers on BAH-AUH on D+40 | PASS | 14/18 |
| 2 | Reprice | Positive | Business BAH-AUH D+40 offer repriced | PASS | HTTP 200 BUSINESS |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1444 | 584e87e7-0a9f-4cd6-aac2-13c9dad61337 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5098 | 297006cc-47a3-4fa4-9f53-325d8cfacba5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 3283ded1-389d-450a-9f1c-7c571e275327 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41064 | 8bea55e0-00f3-4be9-a8c6-86cf9c00f92f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10047 | b35b8c9d-d277-45f2-8992-8e8ac0591203 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9773 | 6f1e647c-ef66-4cd9-a8da-552f4b9309e9 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8117 | 48529929-d320-453b-9c35-f47a69af7200 | 07_Reprice_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR OYVUVU / gdsPNR "" (Book, UAE); tickets GF-722137052710(Booked)
- cleanup OYVUVU: Void 200 cid 82a9cb00-e489-4a2c-a00f-1d96a3edeeb7 ["722137052710:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
