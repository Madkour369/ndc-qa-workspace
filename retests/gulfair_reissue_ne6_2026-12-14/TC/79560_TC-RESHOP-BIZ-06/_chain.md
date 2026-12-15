# 79560_TC-RESHOP-BIZ-06 - TC-RESHOP-BIZ-06 - modifyPrice.taxesAndFees lists the original ticket taxes credited as negative amounts

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OVNWZN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | credited (negative) original taxes listed | FAIL | taxesAndFees [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1388 | c89ac2ba-dde1-4e44-846d-9f4f943d4df6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4872 | b2f981e9-322b-4aaf-9180-0f6cc08a6518 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | 0af67ab0-e5ea-43d7-902d-1c6589d877dc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39640 | b5ccbb71-6a8b-4ef1-817b-5edb29c1d6b9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9638 | fed9025e-3062-4bd8-a32e-5d8f8daf8749 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12097 | 9d465820-d0e0-4799-b659-bb514530efbb | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OVNWZN / gdsPNR "" (Book, UAE); tickets GF-722137052441(Booked)
- cleanup OVNWZN: Void 200 cid dcd6790f-a937-45c7-97f7-27d34f647e06 ["722137052441:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
