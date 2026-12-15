# GF-POS-05 - 2 ADT + 1 CHD + 1 INF RT whole-itinerary date change exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-04, FLOW-V2-RI-PW-12, TC-RI-PRICING-BIZ-05; #66441 bug patterns: #79402, #78792
- **Verdict: BLOCKED**
- AddPassengerDetails HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | undefined: Adult (Ahmed Automation) and Infant (Taha Automation) data is too long: 75 characters, but the maximum allowed is 57 because the adult and infant have the same last name. The count includes, for both
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4400 | 605daa57-afa3-4743-95be-2a0c84459ad1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5962 | 875f69ca-d85b-46b2-9384-b7a09236502d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 400 | 181 | 2d047a8c-bc5b-4ee5-9a4c-9d8c11e92e5e | 03_AddPassengerDetails_req_res.json |

## Observations

- offer 5450 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-19T09:40:00
