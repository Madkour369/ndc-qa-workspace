# 79499_TC-EXCHANGE-VAL-07 - TC-EXCHANGE-VAL-07 - The Exchange selectedOffer equals the Reprice selectedOffer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-07; #66441 bug patterns: GF-BUG-14
- **Verdict: FAIL**
- HTTP 200
- PNRs: OPFXSB (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | same flights, fare family and totals | FAIL | HTTP 200; reprice 501@2027-01-20T07:45 ECONOMY SMART 0 / exchange 501@2027-01-20T07:45 ECONOMY SMART 920 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1218 | 6b63c448-8aca-4541-b7ea-45ec6f17e05d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5243 | b02f3f04-4316-4869-ac9e-9f6464cd309c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | 40b5be22-d5da-4f91-955b-a07a37bad61e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43963 | a7ad253b-d3f0-4556-be0e-0697302a725b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9867 | 22974e7d-3556-4b21-897e-86391b04bba6 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9291 | ec8015fa-8fff-4145-aa81-2202a25eb521 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11962 | a96e98bf-9dc1-438c-a194-6be4a93bb8ab | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8223 | 94396799-8a40-4179-8c37-5ab94b86a6a0 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30879 | 2f4b030f-922b-4df0-9dd3-6f6b038e9eb9 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPFXSB / gdsPNR "" (Book, UAE); tickets GF-722137052283(Booked)
- cleanup OPFXSB: first Void 409 (cid f0e1edea-7bf3-4973-ab13-a837c163dfa2), retry after 20 s 409 (cid 717a2b63-a499-4605-a289-dd0e6b13c1f2)
- cleanup OPFXSB: Void 409 cid 717a2b63-a499-4605-a289-dd0e6b13c1f2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
