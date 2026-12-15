# 79657_TC-SPLIT-POS-02 - TC-SPLIT-POS-02 - A split Reshop with paxIds for one of two adults returns offers for one adult

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-02; #66441 bug patterns: -
- **Verdict: BLOCKED**
- Search HTTP 502 
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 502 | 13339 | 5b3cbcae-9d1d-4533-86da-e1fd62de90ca | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 502 
- BLOCKED: Search HTTP 502 
