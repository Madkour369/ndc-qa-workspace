# 79593_TC-REISSUE-BIZ-12 - TC-REISSUE-BIZ-12 - Abandoning a whole-booking reissue after Reprice leaves the booking unchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLWFCT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | same tickets, itinerary and total | PASS | tickets GF-722137052469(Booked) / GF-722137052469(Booked); itin DXB-BAH 2027-01-13 / DXB-BAH 2027-01-13 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1264 | e66a8b08-f5f4-4909-bc0c-d6db970c6602 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5125 | 83d187e6-4801-459c-b754-cd65323f6f9c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | 0ae74e13-dd52-4954-9004-a90f43d4070b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40141 | 0801ec30-59ea-4656-9b30-b8445e84c430 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10255 | a09fa0f6-5318-4bf3-b8a7-6604cbfe839b | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9727 | 964b2bda-8b32-4f3a-98de-3a4a57b9fafe | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10562 | 9124efdd-7989-4c65-8288-d54b901bdf19 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8166 | 94e59983-e95e-4f1f-b643-ff5b3acf05b2 | 08_Reprice_req_res.json |
| 9 | Retrieve_After_NoExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10490 | b292e0be-0bee-4a97-914c-de915088ee89 | 09_Retrieve_After_NoExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLWFCT / gdsPNR "" (Book, UAE); tickets GF-722137052469(Booked)
- cleanup SLWFCT: Void 200 cid 5ce799b1-ff91-4f94-b467-9aeedca976ba ["722137052469:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
