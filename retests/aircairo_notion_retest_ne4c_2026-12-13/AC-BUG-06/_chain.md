# AC-BUG-06 - An EGY-selector booking is reported changeable under other credentialsSelectors (UAE, KSA, USA)

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- UAE: HTTP 200 {"isChangeable":true}; KSA: HTTP 200 {"isChangeable":true}; USA: HTTP 200 {"isChangeable":true}; control EGY HTTP 200 {"isChangeable":true}
- PNRs: 94JJ6Q (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 894767b3-6416-4344-a869-1389f77aca88 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5db145fa-73f0-4446-810b-50a61e1fb101 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | e48c1d6a-e1c9-40c6-bad7-c24924e27cfa | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 6dfafaba-9e6b-4ea8-beb3-2978b0ac3bc8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4a3fe93b-7f08-440c-b9af-19625906efdd | 05_Retrieve_req_res.json |
| 6 | Eligibility_Selector_UAE | POST api/v2/Reissue/Eligibility | 200 | 1dbea7c2-3130-413c-93e0-ba85bc13ec7e | 06_Eligibility_Selector_UAE_req_res.json |
| 7 | Eligibility_Selector_KSA | POST api/v2/Reissue/Eligibility | 200 | 78b15367-205a-409a-bae8-21cac05e07aa | 07_Eligibility_Selector_KSA_req_res.json |
| 8 | Eligibility_Selector_USA | POST api/v2/Reissue/Eligibility | 200 | 4c76bc7e-bc9b-41c1-8c98-053e6f45c08e | 08_Eligibility_Selector_USA_req_res.json |
| 9 | Eligibility_Control_EGY | POST api/v2/Reissue/Eligibility | 200 | 3e4b1277-fef8-42b4-a5d3-5482cd8e6692 | 09_Eligibility_Control_EGY_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94JJ6Q / gdsPNR 
- cleanup 94JJ6Q: Void 200 cid d5a56efb-9a4f-409e-a854-5e8329ffca4a; tickets after: none; VOIDED
