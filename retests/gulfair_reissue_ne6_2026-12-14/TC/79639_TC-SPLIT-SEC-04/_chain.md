# 79639_TC-SPLIT-SEC-04 - TC-SPLIT-SEC-04 - Sequential passenger ids give no way to find out which ids exist in other bookings

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-SPLIT-SEC-04; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/200
- PNRs: SMIDDB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | same status and error code for a plausible and an impossible id | FAIL | PAX3 HTTP 200 / QQ77 HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1291 | 83251f5a-4a3e-4688-a519-dc0529361749 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5148 | 783f05a4-1e3e-4ff3-a84d-c095a636d962 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 79d6ccd7-9db5-4ae9-bcbc-9211d4c3b718 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42040 | 98cc3513-b5f9-42bd-8b29-13680d9b3a0e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11605 | 2d64c482-5cb7-4469-b5b0-1fc734bced38 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxId_PAX3 | POST api/v2/Reissue/Reshop | 200 | 12531 | b2e95e21-a9fe-4c8f-a4bd-21c357c77e8e | 06_Reshop_PaxId_PAX3_req_res.json |
| 7 | Reshop_PaxId_QQ77 | POST api/v2/Reissue/Reshop | 200 | 10660 | 7858cb81-235a-4ac8-bb78-9812729fe4d8 | 07_Reshop_PaxId_QQ77_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMIDDB / gdsPNR "" (Book, UAE); tickets GF-722137052498(Booked), GF-722137052499(Booked)
- cleanup SMIDDB: Void 200 cid ca556eaf-8cb2-4a8d-85be-aaf96269d860 ["722137052498:Voided","722137052499:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
