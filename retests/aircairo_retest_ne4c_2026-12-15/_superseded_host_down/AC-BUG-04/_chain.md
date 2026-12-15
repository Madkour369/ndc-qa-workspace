# AC-BUG-04 - Offers have no fare-family data: priceClasses and baggageDetails empty, priceClassRefId and baggageDetailsRefId null

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: BLOCKED**
- Search HTTP 502 
- PNRs: none

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 502 | 71c8136e-7f3b-438f-b2ae-62f85e1e6e82 | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 502 
