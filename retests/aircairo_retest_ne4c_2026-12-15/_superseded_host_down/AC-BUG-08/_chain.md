# AC-BUG-08 - Change penalty split evenly over every passenger, infants included; passengers listed one by one with quantity 1

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: BLOCKED**
- Search HTTP 503 
- PNRs: none

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 503 | e2fed25c-7862-4d36-91c9-bdc11430f946 | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 503 
