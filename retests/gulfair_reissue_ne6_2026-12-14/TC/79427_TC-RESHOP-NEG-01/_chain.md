# 79427_TC-RESHOP-NEG-01 - TC-RESHOP-NEG-01 - Reshop rejects a held booking that has no tickets

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead.
- PNRs: OYHFER (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | held booking rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1702 | 0e41e3ce-4fe4-401c-a872-2595d9a906b5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4930 | bf58835b-0301-4fe5-8392-39b5f0acf381 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 233 | adec23f1-9b95-4671-ad66-c5e0da3224bc | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13556 | ef99e2d0-8f9e-4005-b4d3-004457f048bb | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4222 | 5e383618-2814-4a87-ae5a-6d5762619817 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 409 | 4308 | bc05245c-3f0a-4e51-8832-a55e5b1e28d6 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHFER / gdsPNR "" (Hold, UAE); tickets none
- cleanup OYHFER: CancelAfterHold 200 cid 19827d18-d9e9-4cb2-bcac-07103207bbbf; CANCELLED
