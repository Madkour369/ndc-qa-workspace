# 79487_TC-RESHOP-VAL-13 - TC-RESHOP-VAL-13 - A passengers entry repeated for the same type (ADT 1 + ADT 1 for a 2 ADT booking) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-13; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: Passenger Type Codes (PTC) must be unique.
- PNRs: SKTQSE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A passengers entry repeated for the same type (ADT 1 + ADT 1 for a 2 ADT booking) is handled | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Passenger Type Codes (PTC) must be unique. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1420 | 6a126f5a-2404-46bc-b68f-f57b505d6d2c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4906 | 44400d1f-4be0-4b3f-ad0f-277b3f958368 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 74104a5f-e8e5-44c5-9b03-8c06a1963578 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45830 | d4b47706-8d39-4ab5-809d-b375883c86b2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10954 | 453fdac0-c617-47d7-83b0-f20ea5fa8b76 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-13 | POST api/v2/Reissue/Reshop | 400 | 131 | 48a41316-5b57-4e7a-8685-ff6f64fcf343 | 06_Reshop_VAL-13_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKTQSE / gdsPNR "" (Book, UAE); tickets GF-722137052272(Booked), GF-722137052273(Booked)
- cleanup SKTQSE: Void 200 cid 1b1b1d84-8556-4886-88a2-1d44396a96e6 ["722137052272:Voided","722137052273:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
