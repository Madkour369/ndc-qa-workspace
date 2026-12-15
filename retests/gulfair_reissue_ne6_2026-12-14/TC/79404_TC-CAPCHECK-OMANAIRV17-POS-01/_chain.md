# 79404_TC-CAPCHECK-OMANAIRV17-POS-01 - TC-CAPCHECK-OMANAIRV17-POS-01 - Gulf Air (UAE and KSA selectors) returns offers on the run host before any Reissue case (CAPCHECK row of #66441 applied to Gulf Air)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-CAPCHECK-OMANAIRV17-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- UAE 25, KSA 30
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Search | Positive | UAE DXB-BAH: HTTP 200 with GF offers | PASS | HTTP 200; 25 offers |
| 2 | Search | Positive | KSA RUH-BAH: HTTP 200 with GF offers | PASS | HTTP 200; 30 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_UAE_DXB-BAH | POST api/v2/FlightSearch/Search | 200 | 2509 | c635c2d4-a48c-49e4-8a40-4e75f3f2dc62 | 01_Search_UAE_DXB-BAH_req_res.json |
| 2 | Search_KSA_RUH-BAH | POST api/v2/FlightSearch/Search | 200 | 1804 | 0b0689ed-4e51-46ba-aa83-eb440c2108fa | 02_Search_KSA_RUH-BAH_req_res.json |

## Observations

