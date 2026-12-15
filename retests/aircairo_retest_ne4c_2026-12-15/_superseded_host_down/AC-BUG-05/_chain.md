# AC-BUG-05 - Offer priceDetails show the change charge as the base fare; baseDifference 0 and taxDifference = re-collected tax

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: BLOCKED**
- Search HTTP 503 
- PNRs: none

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 503 | 3d85e785-01c5-40c8-8aa9-620e6283fea4 | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 503 
