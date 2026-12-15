# 79582_TC-RESHOP-NEG-18 - TC-RESHOP-NEG-18 - Moving the outbound leg of a round trip to a date after the return date is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-18; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journey must depart on or after the previous one.
- PNRs: OYEMOH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | outbound after return rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journey must depart on or after the previous one. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3509 | 200d564e-7dc9-490e-a2f8-a794f7018ba1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5642 | 4b5fd704-4e1d-4457-840b-9afee68ce0ea | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 77734469-9924-45c5-bff9-a43fb2f51c4c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41997 | f70ccd70-e585-440e-8e6d-5e20ce5bfe0a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11427 | 7944a9ae-444e-42db-a42d-8acd2f3792d5 | 05_Retrieve_req_res.json |
| 6 | Reshop_Outbound_D+45_after_return_D+37 | POST api/v2/Reissue/Reshop | 409 | 4988 | 594db27c-3393-4475-a11d-4981cd6d1bf9 | 06_Reshop_Outbound_D+45_after_return_D+37_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OYEMOH / gdsPNR "" (Book, UAE); tickets GF-722137052458(Booked)
- cleanup OYEMOH: Void 200 cid 9b87fd0a-0e31-4044-9259-6372fcba39e3 ["722137052458:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
