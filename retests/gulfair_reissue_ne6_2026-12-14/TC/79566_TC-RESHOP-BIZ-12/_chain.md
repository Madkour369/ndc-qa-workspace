# 79566_TC-RESHOP-BIZ-12 - TC-RESHOP-BIZ-12 - Change penalty per passenger type for an ADT, CHD and INF booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-12; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- HTTP 200
- PNRs: OZBCXR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | one modifyPrice line per type (ADT, CHD, INF) | PASS | types ADTx1, CHDx1, INFx1 |
| 2 | Reshop | Business Rule | ADT penalty equals the fare-rule date-change fee (null) and INF penalty is not higher than ADT | FAIL | per-type penalty {"ADT":0,"CHD":0,"INF":0}; offer penalty 0; line keys passengerTypeCode,passengerQuantity,paxTotalAmount,paxBaseAmount,paxTotalTaxAmount,penalty,taxesAndFees |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1856 | 7087b6a3-bc41-4857-acba-aa0719c2be97 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5469 | 3afc6349-1a0f-4a2c-aab3-9e11f577f17b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | 3a89207a-8545-4c5e-bef8-cc0d72f151be | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47733 | c6565dee-f311-4a90-b8ce-a54bd8515b94 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 14215 | 15819d7f-5491-4b8a-b4ca-b5cbce04b98e | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12642 | 61e1cb57-76db-4545-9803-5c3d3ad613cc | 06_Reshop_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZBCXR / gdsPNR "" (Book, UAE); tickets GF-722137052447(Booked), GF-722137052448(Booked), GF-722137052449(Booked)
- cleanup OZBCXR: Void 200 cid 70833230-6fc8-48df-a5a6-eec921cb725f ["722137052447:Voided","722137052448:Voided","722137052449:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
