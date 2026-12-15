# 79551_TC-REISSUE-REG-02 - TC-REISSUE-REG-02 - Hold and BookAfterHold for Gulf Air still work

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-02; #66441 bug patterns: -
- **Verdict: PASS**
- OYUPYK
- PNRs: OYUPYK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Hold/BookAfterHold | Regression | Hold 200 then BookAfterHold 200 with tickets | PASS | PNR OYUPYK; BookAfterHold 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1528 | b6d7cda9-771d-438e-a996-44e30af2bca0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4924 | 3d35d6a4-ff4e-4cd9-9382-306f243e8c36 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 7b615be8-3d1f-44b5-9828-f96ab532131f | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 12996 | 37b4df3e-c6e8-47d1-9d12-56544794f33c | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4064 | 6f715de5-eea7-4aab-aa90-fec36d0613fd | 05_Retrieve_req_res.json |
| 6 | BookAfterHold | POST api/v2/FlightBooking/BookAfterHold | 200 | 22406 | 460be997-330b-462e-bc42-017843e2c50e | 06_BookAfterHold_req_res.json |
| 7 | Retrieve_AfterBookAfterHold | POST api/v2/FlightBooking/Retrieve | 200 | 9696 | add98b89-f74b-45b7-8bf6-e43f02a6250f | 07_Retrieve_AfterBookAfterHold_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYUPYK / gdsPNR "" (Hold, UAE); tickets none
- cleanup OYUPYK: Void 200 cid c7e9f46b-7560-49db-b29d-598a4f1e7f8b ["722137052570:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
