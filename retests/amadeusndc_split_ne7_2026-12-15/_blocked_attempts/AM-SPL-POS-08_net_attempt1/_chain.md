# AM-SPL-POS-08 - Split one of two adults, then reissue the NEW PNR to a new date (Eligibility -> Reshop -> Reprice -> Exchange); the parent is unchanged

- Run: 2026-12-15T14:11:06.558Z -> 2026-12-15T14:11:30.858Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split + Reissue; type: End-to-end
- **Verdict: BLOCKED**
- Search HTTP 0
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 0 | 24295 | 67debe0a-b07a-41db-9b1c-b7e48715aeb7 | 01_Search_req_res.json |

## Observations

