# 79436_TC-RESHOP-NEG-13 - TC-RESHOP-NEG-13 - Origin equal to destination is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-13; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: Origin and Destination must be different.
- PNRs: SMEDJO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Origin equal to destination is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Origin and Destination must be different. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1595 | 4a11ce46-c9f8-4915-9f04-b7f58ddb5da6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5241 | 5b0f0470-8d19-4338-b447-8d7b289785f6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 60f3c08a-63f0-432e-b605-92be5d92cfde | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40547 | 613d7b0b-c19c-40b6-97bd-034cf0cd5d56 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10145 | 3a0e92f5-b038-4d5a-b0b2-9334439411e9 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-13 | POST api/v2/Reissue/Reshop | 400 | 128 | f12cbb14-25af-4a36-92ae-a52cc662898b | 06_Reshop_NEG-13_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMEDJO / gdsPNR "" (Book, UAE); tickets GF-722137052343(Booked)
- cleanup SMEDJO: Void 200 cid 0b0f4a49-86f4-45af-8974-91fbf4982878 ["722137052343:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
