# GF-BIZ-02 - Held booking cancelled with CancelAfterHold: Eligibility and Reshop rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RI-DT-BIZ-11, TC-RI-DT-BIZ-09; #66441 bug patterns: -
- **Verdict: PASS**
- held+cancelled: Reshop HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead., Eligibility HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: QQHLHB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Reshop on a held (unticketed) booking is rejected (TC-RI-DT-BIZ-09) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead. 0 offers |
| 2 | CancelAfterHold | Positive | CancelAfterHold cancels the hold (TC-RI-REG-02) | PASS | see CancelAfterHold step |
| 3 | Eligibility | Business Rule | cancelled hold is not changeable (TC-RI-DT-BIZ-11) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1392 | c9c9c8a9-80e4-4576-b02a-35870d7126b1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4962 | 6627de61-74dc-4dea-9fe8-cf88830e43a6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 206 | 2bbfc567-ad54-4a49-8d91-da28d63636db | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13117 | 1f185e5b-b79c-494c-a3ff-0377ab9225f7 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3055 | 7540e018-6151-40f7-bf4b-322da051b56a | 05_Retrieve_req_res.json |
| 6 | Reshop_HeldNotTicketed | POST api/v2/Reissue/Reshop | 409 | 3009 | 62933159-6981-4ae5-b9b0-0bbfd03e5a25 | 06_Reshop_HeldNotTicketed_req_res.json |
| 7 | CancelAfterHold | POST api/v2/FlightBooking/CancelAfterHold | 200 | 2703 | 8020001e-2c0e-4bdc-810c-4852c6de3a93 | 07_CancelAfterHold_req_res.json |
| 8 | Retrieve_AfterCancel | POST api/v2/FlightBooking/Retrieve | 409 | 1198 | c9002fb5-ba39-4349-9116-ec6fc2dccd6e | 08_Retrieve_AfterCancel_req_res.json |
| 9 | Eligibility_AfterCancelAfterHold | POST api/v2/Reissue/Eligibility | 409 | 1246 | eda42c38-d6e1-4e10-a5fd-07b218b4e4fc | 09_Eligibility_AfterCancelAfterHold_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QQHLHB / gdsPNR "" (Hold, UAE); tickets none
- cleanup QQHLHB: CancelAfterHold 200 cid 8020001e-2c0e-4bdc-810c-4852c6de3a93; CANCELLED
