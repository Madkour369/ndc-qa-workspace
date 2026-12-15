# TC-RI-CAP-04 - TC-RI-CAP-04 - A supplier that has not implemented the common Reissue interface returns 409 OperationNotSupported

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-CAP-04; #66441 bug patterns: -
- **Verdict: PASS**
- SabreAtpco HTTP 409 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupporte | SabreNDC HTTP 409 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupporte
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | a supplier without Reissue returns 409 OperationNotSupported | PASS | SabreAtpco HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupporte / SabreNDC HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupporte |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Eligibility_SabreAtpco | POST api/v2/Reissue/Eligibility | 409 | 128 | c0aec9b0-3f1a-48e7-965e-47b681fb4779 | 01_Eligibility_SabreAtpco_req_res.json |
| 2 | Eligibility_SabreNDC | POST api/v2/Reissue/Eligibility | 409 | 127 | 761e8570-78b1-44e8-81ab-890524d20535 | 02_Eligibility_SabreNDC_req_res.json |

## Observations

