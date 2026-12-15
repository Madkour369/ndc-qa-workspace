# 79452_TC-RESHOP-BND-02 - TC-RESHOP-BND-02 - Three searchCriteria entries (multi-city) are rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The request lists 3 journeys but the booking has only 1.
- PNRs: SGJUBG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | Three searchCriteria entries (multi-city) are rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 3 journeys but the booking has only 1. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1472 | 2aaf8fae-23d2-4b01-b9f1-19aa33ef8e1d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5122 | 1b635673-6fa0-4ead-a89c-e8ce2d5365a2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | 8566b8a5-9676-4238-9963-59e4e7054b66 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40588 | be85373f-9101-46bd-9b29-55f7cafcb1eb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10832 | e844c635-a16e-4f93-a76c-de6643a6488d | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-02 | POST api/v2/Reissue/Reshop | 409 | 4529 | fc76ba8a-60f5-42a2-a39b-6e1934b1e04c | 06_Reshop_BND-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SGJUBG / gdsPNR "" (Book, UAE); tickets GF-722137052252(Booked)
- cleanup SGJUBG: Void 200 cid a4d16e9e-5439-4569-80c9-c0b6d3109434 ["722137052252:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
