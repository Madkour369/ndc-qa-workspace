# 79429_TC-RESHOP-NEG-03 - TC-RESHOP-NEG-03 - Reshop rejects a cancelled hold

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: OYLTIG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | cancelled hold rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1355 | b7294099-c40d-46b8-8a50-f2f14f5d0059 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5273 | 26f9b212-87b6-47bf-bd73-ca85a30e558b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | 3789c223-d6f9-4510-bf74-4bf175cf67d4 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13196 | ada6815b-c402-41ed-9bec-13316fa35bf0 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3992 | a10954db-9378-4a44-958f-86e45fcb5e2b | 05_Retrieve_req_res.json |
| 6 | CancelAfterHold | POST api/v2/FlightBooking/CancelAfterHold | 200 | 2882 | 59a36bf9-4213-44f6-9c6b-0b1afb58df17 | 06_CancelAfterHold_req_res.json |
| 7 | Retrieve_AfterCancel | POST api/v2/FlightBooking/Retrieve | 409 | 1179 | 4e8f4534-caed-471e-ab6f-0ef147eedfd2 | 07_Retrieve_AfterCancel_req_res.json |
| 8 | Reshop_AfterCancel | POST api/v2/Reissue/Reshop | 409 | 1604 | b183e444-fffc-446d-8b28-17d431cd6789 | 08_Reshop_AfterCancel_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYLTIG / gdsPNR "" (Hold, UAE); tickets none
- cleanup OYLTIG: CancelAfterHold 200 cid 59a36bf9-4213-44f6-9c6b-0b1afb58df17; CANCELLED
