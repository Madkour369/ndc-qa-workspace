# 79554_TC-REISSUE-REG-05 - TC-REISSUE-REG-05 - The Reissue endpoints do not exist in V1

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-05; #66441 bug patterns: -
- **Verdict: PASS**
- Eligibility 404, Reshop 404, Reprice 404, Exchange 404
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | V1 Eligibility | Regression | HTTP 404 | PASS | HTTP 404  |
| 2 | V1 Reshop | Regression | HTTP 404 | PASS | HTTP 404  |
| 3 | V1 Reprice | Regression | HTTP 404 | PASS | HTTP 404  |
| 4 | V1 Exchange | Regression | HTTP 404 | PASS | HTTP 404  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | V1_Reissue_Eligibility | POST api/v1/Reissue/Eligibility | 404 | 126 | c498918b-3272-4b75-b996-05043f080057 | 01_V1_Reissue_Eligibility_req_res.json |
| 2 | V1_Reissue_Reshop | POST api/v1/Reissue/Reshop | 404 | 443 | 7f1077af-ad9d-4374-af99-04055b5aed3e | 02_V1_Reissue_Reshop_req_res.json |
| 3 | V1_Reissue_Reprice | POST api/v1/Reissue/Reprice | 404 | 130 | 261d0382-5f7a-486d-85c2-f5c2f375a5b8 | 03_V1_Reissue_Reprice_req_res.json |
| 4 | V1_Reissue_Exchange | POST api/v1/Reissue/Exchange | 404 | 123 | 713dd0b0-76c2-4d5b-bbb2-71dc77f5bf73 | 04_V1_Reissue_Exchange_req_res.json |

## Observations

