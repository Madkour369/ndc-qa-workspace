# 79426_TC-ELIG-NEG-04 - TC-ELIG-NEG-04 - An unknown pnr is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-ELIG-NEG-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | bookingToken: Booking Token is an invalid token for TPC provider.
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | unknown pnr rejected (4xx) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 400 | 146 | 3285d953-3c75-4923-b85a-b5df7705d515 | 01_Eligibility_UnknownPnr_req_res.json |

## Observations

