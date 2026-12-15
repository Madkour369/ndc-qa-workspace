# 79571_TC-RESHOP-BND-12 - TC-RESHOP-BND-12 - Reissue amount for a 9-passenger booking (5 ADT + 2 CHD + 2 INF) adds up across all passengers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-12; #66441 bug patterns: -
- **Verdict: BLOCKED**
- AddPassengerDetails HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: Duplicate passengers detected
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1783 | b2a28a57-fb2b-47fd-b6d1-3ac90c732e43 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5094 | 6cc698fb-1779-466c-864e-4bde8cc9aa59 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 400 | 174 | 8c4ff8f5-f636-4c99-89f3-d4fc4d6686a0 | 03_AddPassengerDetails_req_res.json |

## Observations

- offer 7640 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- BLOCKED: AddPassengerDetails HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | PredicateValidator: Duplicate passengers detected
