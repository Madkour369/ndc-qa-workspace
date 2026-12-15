# 79686_TC-SPLIT-POS-04 - TC-SPLIT-POS-04 - A split Exchange returns the new PNR in pnr and the parent PNR in originalPnr

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-04; #66441 bug patterns: -
- **Verdict: BLOCKED**
- Search HTTP 502 
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 502 | 13355 | 4b495522-8a7b-4ace-a662-f09e97070616 | 01_Search_req_res.json |

## Observations

- Search failed: HTTP 502 
- BLOCKED: Search HTTP 502 
