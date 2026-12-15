# MS-SPL-CAP-01 - Search returns EgyptAir (MS) offers for a mixed ADT/CHD/INF party on ne-5

- Run: 2026-12-15T12:24:00.088Z -> 2026-12-15T12:24:02.533Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Capability; type: Positive
- **Verdict: PASS**
- 16 offers
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Search 200 with at least one MS offer | PASS | HTTP 200; 16 offers, 16 MS | 718af9fd-2bee-4c4d-95d2-658692a57ed1 |
| 2 | offer passengerFareBreakdown covers ADT, CHD and INF | PASS | offers[0] breakdown types ADT+CHD+INF (one entry per type) | 718af9fd-2bee-4c4d-95d2-658692a57ed1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_2ADT_1CHD_1INF | POST api/v2/FlightSearch/Search | 200 | 2422 | 718af9fd-2bee-4c4d-95d2-658692a57ed1 | 01_Search_2ADT_1CHD_1INF_req_res.json |

## Observations

