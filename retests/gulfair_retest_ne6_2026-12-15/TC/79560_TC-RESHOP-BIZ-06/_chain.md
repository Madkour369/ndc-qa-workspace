# 79560_TC-RESHOP-BIZ-06 - TC-RESHOP-BIZ-06 - modifyPrice.taxesAndFees lists the original ticket taxes credited as negative amounts

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RYKEGH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | credited (negative) original taxes listed | FAIL | taxesAndFees [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1252 | 1c64b40d-ad10-4242-80c7-ca452a75063c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4835 | 065609c5-4e6b-4951-8bae-8ec7e74cfed2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | a7f3f076-79b4-459d-bb64-1498bd935fe5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 36736 | 6f0e83ad-61bd-4680-9245-1e3362eb1a27 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9220 | b4c65747-42b6-4116-9f19-974d0680ee9b | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10081 | a1531cc3-6250-4142-8e40-18e779e461a1 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYKEGH / gdsPNR "" (Book, UAE); tickets GF-722137053612(Booked)
- cleanup RYKEGH: Void 200 cid 86f59c2d-afb6-405a-b0f6-c16d374ba932 ["722137053612:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
