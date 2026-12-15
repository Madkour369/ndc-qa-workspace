# 79474_TC-ELIG-VAL-09 - TC-ELIG-VAL-09 - A malformed JSON body is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-09; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | request: The request field is required. | $.pnr: Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed. Path: $.pnr | LineNumber: 0 | BytePositionInLine: 56.
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | malformed JSON -> 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.pnr: Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed. Path: $.pnr / LineNumber: 0 / BytePositionInLine: 56. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Eligibility_MalformedJson | POST api/v2/Reissue/Eligibility | 400 | 120 | e91fc6a2-f3dd-4840-a141-7bd1f18a039e | 01_Eligibility_MalformedJson_req_res.json |

## Observations

