# 79463_TC-ELIG-BND-03 - TC-ELIG-BND-03 - A 7-character pnr is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-ELIG-BND-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 603: Access denied: You donât have permission to perform any actions on this booking.
- PNRs: SMLYCI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Boundary | A 7-character pnr is rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1533 | 9109d8db-8db2-4ec1-9855-834855a8128f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5008 | b8eab2ed-fbd5-4650-96c3-67d9f9efb70b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 188 | 395fbb5f-c1b2-4fbc-852f-cf1a025e961b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38785 | 83b42175-2414-423e-9770-e48136292f39 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11939 | 8bcb3451-08b6-4f81-afad-e15d326d7581 | 05_Retrieve_req_res.json |
| 6 | Eligibility_BND-03 | POST api/v2/Reissue/Eligibility | 409 | 1734 | d799e58f-d674-480c-88b1-449d3d4c7a12 | 06_Eligibility_BND-03_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMLYCI / gdsPNR "" (Book, UAE); tickets GF-722137052369(Booked)
- cleanup SMLYCI: Void 200 cid ffee7728-c612-4fa1-9283-05541a57bb27 ["722137052369:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
