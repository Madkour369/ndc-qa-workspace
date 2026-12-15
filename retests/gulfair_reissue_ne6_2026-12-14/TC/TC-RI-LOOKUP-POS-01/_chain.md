# TC-RI-LOOKUP-POS-01 - TC-RI-LOOKUP-POS-01 - Reissue Lookup by Reissue PNR (V2 has no Lookup route: verified)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-LOOKUP-POS-01; #66441 bug patterns: -
- **Verdict: N/A (verified)**
- POST 404 / GET 404: no Reissue Lookup route in V2, the reissued booking is read with V2 Retrieve
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Lookup | Positive | Lookup route exists | INFO | POST HTTP 404  / GET HTTP 404  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | V2_Reissue_Lookup | POST api/v2/Reissue/Lookup | 404 | 126 | 44a535d7-fc30-4fa0-b4d6-883233bd45dc | 01_V2_Reissue_Lookup_req_res.json |
| 2 | V2_Reissue_Lookup_GET | GET api/v2/Reissue/Lookup?pnr=ZQX9KP | 404 | 520 | b0065e4e-1d44-431d-8bb4-0eee1ffdd00c | 02_V2_Reissue_Lookup_GET_req_res.json |

## Observations

