# 79512_TC-RESHOP-BIZ-04 - TC-RESHOP-BIZ-04 - Reshop works without a prior Eligibility call

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHBMP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Reshop straight after Book (no Eligibility): HTTP 200 with offers | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1464 | f9499169-61c1-46af-8a16-904ece060d29 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5139 | f7e5f040-29dd-47e3-a371-ea04f298fe51 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 6a6fe9ca-a09e-44cd-a200-0f294ed40ae4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40151 | 14e1d0af-d89a-491b-984d-1de558e4ff09 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10229 | 9433f376-c426-4c6a-a0eb-ab7c3079e515 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10258 | 2f32d3a0-b660-43c2-a06a-4756cb36f881 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHBMP / gdsPNR "" (Book, UAE); tickets GF-722137052394(Booked)
- cleanup OYHBMP: Void 200 cid 6467d88e-db20-4d75-9119-623d60d4d886 ["722137052394:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
