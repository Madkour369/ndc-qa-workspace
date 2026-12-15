# 79626_TC-REISSUE-SEC-06 - TC-REISSUE-SEC-06 - A plain-HTTP request is redirected or refused and returns no business data

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-06; #66441 bug patterns: -
- **Verdict: PASS**
- 301
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | redirect (301/302/307/308), refused or blocked; no business data | PASS | HTTP 301; location https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/v2/Reissue/Eligibility |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Eligibility_PlainHttp | POST api/v2/Reissue/Eligibility | 301 | 352 | 92903313-b9e6-4306-8671-7e185f5d446c | 01_Eligibility_PlainHttp_req_res.json |

## Observations

