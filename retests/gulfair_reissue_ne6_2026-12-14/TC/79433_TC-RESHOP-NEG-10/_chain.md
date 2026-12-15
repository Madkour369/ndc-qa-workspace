# 79433_TC-RESHOP-NEG-10 - TC-RESHOP-NEG-10 - Trip-type change (one-way booking reshopped as a round trip) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The request lists 2 journeys but the booking has only 1.
- PNRs: OXTBWW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Trip-type change (one-way booking reshopped as a round trip) is rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 2 journeys but the booking has only 1. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1336 | bd5628fe-ad94-4828-b837-765a2b6d4ec6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4959 | ffb3d3fc-39b4-4f0f-b1dd-9e10367afd7d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | 1fb6fb66-5fd4-4598-8bc0-92aa77c746a0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41802 | 9417cf07-ca57-41e3-a196-ad1efdd0ba61 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10370 | 985a9ce4-ae10-4025-a5a1-aa2b86c062f2 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-10 | POST api/v2/Reissue/Reshop | 409 | 4632 | d28f8be3-d95b-470a-afc2-2f589a5372ec | 06_Reshop_NEG-10_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXTBWW / gdsPNR "" (Book, UAE); tickets GF-722137052344(Booked)
- cleanup OXTBWW: Void 200 cid 96367f0a-8710-4738-87c3-e878c7acac35 ["722137052344:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
