# 79654_TC-CAPCHECK-SPLIT-POS-01 - TC-CAPCHECK-SPLIT-POS-01 - Supplier under test returns offers on the run host before any split case

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-CAPCHECK-SPLIT-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- D+30 25, D+37 25
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Search | Positive | DXB-BAH D+30: HTTP 200 with offers | PASS | HTTP 200; 25 offers |
| 2 | Search | Positive | DXB-BAH D+37: HTTP 200 with offers | PASS | HTTP 200; 25 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_DXB-BAH_D30 | POST api/v2/FlightSearch/Search | 200 | 1773 | 00c79bfa-d793-41b5-9e29-1282b0fdd777 | 01_Search_DXB-BAH_D30_req_res.json |
| 2 | Search_DXB-BAH_D37 | POST api/v2/FlightSearch/Search | 200 | 1222 | 0dd13106-416e-40f0-9052-40a2be11c6cd | 02_Search_DXB-BAH_D37_req_res.json |

## Observations

