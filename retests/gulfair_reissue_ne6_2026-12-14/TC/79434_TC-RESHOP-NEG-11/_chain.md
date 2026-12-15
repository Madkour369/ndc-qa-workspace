# 79434_TC-RESHOP-NEG-11 - TC-RESHOP-NEG-11 - A Reshop identical to the booked itinerary (same route and date) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OXVSYQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | A Reshop identical to the booked itinerary (same route and date) is handled | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1328 | 192334fc-c59c-42a1-9420-782502d141e3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5416 | 753cecab-9101-48b3-b310-9ffc636c7a77 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | aa1222fc-c5e2-499a-b40c-5ca6d3f979fa | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43005 | 38092538-c342-47a2-8a6a-52a2690cf44f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9243 | f5be302a-4072-47e4-9bc4-509e6022eed2 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-11 | POST api/v2/Reissue/Reshop | 200 | 10020 | f2ee1f4f-b0af-4817-90e8-06080982d298 | 06_Reshop_NEG-11_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXVSYQ / gdsPNR "" (Book, UAE); tickets GF-722137052243(Booked)
- cleanup OXVSYQ: Void 200 cid 503950b3-dbd7-4cdd-afc2-8c47cfdd624b ["722137052243:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
