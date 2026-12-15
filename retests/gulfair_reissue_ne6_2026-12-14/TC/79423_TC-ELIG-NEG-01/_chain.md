# 79423_TC-ELIG-NEG-01 - TC-ELIG-NEG-01 - Held (not ticketed) booking is not reported changeable

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-ELIG-NEG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYAUFB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | rejected or isChangeable = false | PASS | HTTP 200 {"isChangeable":false} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1263 | 86f57465-951f-4612-a7fe-f4c886d5bd1e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5468 | 139a141d-ceb1-4b65-bb95-38c3d2a9776b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | f5d21f05-b3a8-49db-bf4c-af42feb4f4eb | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13419 | 2a29b691-5d35-4cf4-a262-8fe1e38b8866 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3532 | b565b8a9-6358-4891-b3be-a767254a1b34 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3898 | da4654db-5f33-4abd-a241-d5acc02eabc1 | 06_Eligibility_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYAUFB / gdsPNR "" (Hold, UAE); tickets none
- cleanup OYAUFB: CancelAfterHold 200 cid 2a0384cb-36b4-4f5a-8489-06289c73a0b9; CANCELLED
