# 79638_TC-SPLIT-SEC-03 - TC-SPLIT-SEC-03 - The error for a wrong paxId does not reveal the booking's real passenger ids, names or types

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-SPLIT-SEC-03; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYSZXS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | rejected; no real passenger id or name in the response | FAIL | HTTP 200; real ids PAX1,PAX2 leaked false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1383 | a8df735a-216e-421d-8ce6-e93cd7c58fbe | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5010 | 3dbb845e-4773-431e-9cc0-2113e3c84433 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 50b8a98f-172d-4f09-9642-11f274c4abef | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43224 | b49d7cf2-7cbb-4a3c-872c-12b32adb1f33 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9897 | 937dfb10-0f93-4219-8244-61a172be9e0e | 05_Retrieve_req_res.json |
| 6 | Reshop_WrongPaxId | POST api/v2/Reissue/Reshop | 200 | 11430 | 175fea0c-0a07-4481-a63a-e40bdf01063b | 06_Reshop_WrongPaxId_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYSZXS / gdsPNR "" (Book, UAE); tickets GF-722137052706(Booked), GF-722137052707(Booked)
- cleanup OYSZXS: Void 200 cid 08bec43c-a6f6-4927-9b64-083e32f12c22 ["722137052706:Voided","722137052707:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
