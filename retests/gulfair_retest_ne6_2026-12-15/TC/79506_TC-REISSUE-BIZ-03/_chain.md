# 79506_TC-REISSUE-BIZ-03 - TC-REISSUE-BIZ-03 - The supplier change fee or penalty is returned in the reissue pricing

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-03; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- HTTP 200
- PNRs: ROYYYN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | penalty returned and equal to the fare-rule fee 257 | FAIL | booked ECONOMY SMART; reshop penalty 0; reprice penalty 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1886 | c4c4f422-709a-4cf4-9d29-32210dcb2112 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4963 | 75ab0d97-51c0-4bdb-aa12-69722c5f6cbb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 154 | caf1fc8b-8901-4c9d-8eb7-914a9b3c4417 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38528 | 9b397db0-c7da-458a-b6d2-1c9fce1f5f4d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9358 | 4eda0926-a425-42c2-bdf6-83a935873eec | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10682 | 16a80201-a7f9-43ca-836e-4ddcb4892870 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8015 | e3a31724-3ac1-4488-9641-431fbd943ca9 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROYYYN / gdsPNR "" (Book, UAE); tickets GF-722137053592(Booked)
- cleanup ROYYYN: Void 200 cid 50ea3dd2-bcf9-43bd-8f3f-08a1f8462085 ["722137053592:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
