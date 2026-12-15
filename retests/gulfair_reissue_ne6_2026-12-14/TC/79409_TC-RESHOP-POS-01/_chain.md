# 79409_TC-RESHOP-POS-01 - TC-RESHOP-POS-01 - Date change on the same route returns a responseId and at least one offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SHLAQT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1762 | dbbe25b8-b5ce-4b23-a6cc-f65c668bede9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5176 | aafa7c24-c090-4612-b390-9ae825fa0528 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 209 | 008e9fbd-c6ed-4a5c-84f0-2de838528764 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38584 | f51094e2-2573-481a-9e92-f380b5443c46 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9371 | 5d188439-ba79-47e4-b6a0-9564746a766a | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11500 | 6e8527e5-df6b-4031-b5bc-bb0a03b91dad | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHLAQT / gdsPNR "" (Book, UAE); tickets GF-722137052325(Booked)
- cleanup SHLAQT: Void 200 cid 4a5d4e06-fbe9-4385-82c1-6f960c9cbf05 ["722137052325:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
