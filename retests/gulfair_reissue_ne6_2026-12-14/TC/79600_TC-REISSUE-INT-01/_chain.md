# 79600_TC-REISSUE-INT-01 - TC-REISSUE-INT-01 - A booking made through the V1 booking chain can be reissued with the V2 Reissue endpoints

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-REISSUE-INT-01; #66441 bug patterns: -
- **Verdict: BLOCKED**
- V1 booking chain not usable for Gulf Air on this host: V1 Search HTTP 404  (V1 collection not available locally; row is BLOCKED env/data per its own note)
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | V1_Search | POST api/v1/FlightSearch/Search | 404 | 116 | 00a84753-23ee-47a1-9657-28cb26ef3116 | 01_V1_Search_req_res.json |

## Observations

