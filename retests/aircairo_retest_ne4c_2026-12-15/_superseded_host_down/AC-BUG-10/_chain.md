# AC-BUG-10 - Round trip: outbound moved after the inbound is accepted and priced; both-leg Reshop returns 200 with 0 offers

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: BLOCKED**
- Search HTTP 503 
- PNRs: none

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 503 | bdd7fde1-ce3f-486d-ac4b-e63dd20d05f8 | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 503 
