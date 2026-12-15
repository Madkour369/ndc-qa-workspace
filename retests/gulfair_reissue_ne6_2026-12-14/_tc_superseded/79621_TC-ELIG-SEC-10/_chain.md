# 79621_TC-ELIG-SEC-10 - TC-ELIG-SEC-10 - API key accepted only in the x-api-key header and never echoed

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-10; #66441 bug patterns: -
- **Verdict: BLOCKED**
- FareConfirm HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: "Oops! Something went wrong on our end."Please try again in a moment. If the issue persists, contact support team.
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1313 | 1f42a3f3-1391-4b91-8b00-d60da1063614 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 409 | 3693 | 21e7fe2b-c53f-4145-b0ff-7bedaf1bc4f7 | 02_FareConfirm_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- BLOCKED: FareConfirm HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: "Oops! Something went wrong on our end."Please try again in a moment. If the issue persists, contact support team.
