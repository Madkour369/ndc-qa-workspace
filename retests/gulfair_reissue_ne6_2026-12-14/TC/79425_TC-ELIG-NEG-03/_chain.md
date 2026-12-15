# 79425_TC-ELIG-NEG-03 - TC-ELIG-NEG-03 - Cancelled hold is not reported changeable

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-ELIG-NEG-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: SBBCDA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | rejected or isChangeable = false | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1309 | 9fffe331-2b86-440f-a488-723110c1b31d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5251 | 2a57afff-403a-476a-9b16-fbba3772bfaf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 233 | 94022eb9-a619-4e2b-8b77-c91969e79fb7 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 14309 | 1e12bc6c-1f5d-41e1-8f55-72e46e2447c0 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3942 | 8e078bc9-a130-48d4-a7f3-878ffe8fc21a | 05_Retrieve_req_res.json |
| 6 | CancelAfterHold | POST api/v2/FlightBooking/CancelAfterHold | 200 | 2773 | 699da4cb-6801-44fe-96bb-deb5e5633c78 | 06_CancelAfterHold_req_res.json |
| 7 | Retrieve_AfterCancel | POST api/v2/FlightBooking/Retrieve | 409 | 1845 | 970d2469-3b32-4071-84db-2b00075644cf | 07_Retrieve_AfterCancel_req_res.json |
| 8 | Eligibility_AfterCancel | POST api/v2/Reissue/Eligibility | 409 | 2414 | f3f3bb32-653b-4942-a17d-85c38be8c6af | 08_Eligibility_AfterCancel_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBBCDA / gdsPNR "" (Hold, UAE); tickets none
- cleanup SBBCDA: CancelAfterHold 200 cid 699da4cb-6801-44fe-96bb-deb5e5633c78; CANCELLED
