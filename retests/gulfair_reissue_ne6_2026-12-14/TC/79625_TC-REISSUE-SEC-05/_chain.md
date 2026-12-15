# 79625_TC-REISSUE-SEC-05 - TC-REISSUE-SEC-05 - A cross-origin request gets no permissive CORS answer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-05; #66441 bug patterns: -
- **Verdict: PASS**
- 405 ACAO=-, 405 ACAO=-
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | no Access-Control-Allow-Origin * or reflected evil origin | PASS | HTTP 405 ; ACAO -; ACAC - |
| 2 | Exchange | Security | no Access-Control-Allow-Origin * or reflected evil origin | PASS | HTTP 405 ; ACAO -; ACAC - |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | CORS_preflight_Eligibility | OPTIONS api/v2/Reissue/Eligibility | 405 | 119 | 399c9096-3a3b-49aa-8201-f940742260bf | 01_CORS_preflight_Eligibility_req_res.json |
| 2 | CORS_preflight_Exchange | OPTIONS api/v2/Reissue/Exchange | 405 | 632 | e6577d4e-730c-4dd4-be4a-2b7cfe80e12f | 02_CORS_preflight_Exchange_req_res.json |

## Observations

