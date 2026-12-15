# 79563_TC-RESHOP-BIZ-09 - TC-RESHOP-BIZ-09 - Reshop offer priceDetails equal the V2 Search price for the same flight and fare family

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-09; #66441 bug patterns: GF-BUG-05
- **Verdict: FAIL**
- HTTP 200
- PNRs: PAKVRD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | priceDetails.totalAmount = Search totalAmount for the same flight and family | FAIL | 18/18 differ; e.g. ECONOMY SMART reshop 0 vs search 966; ECONOMY FLEX reshop 144 vs search 1109 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1908 | abda54c1-f2ce-435a-ad26-c833615c47d4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7388 | a0346fc1-a1c8-4098-ae4f-6632a0663c7d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | db10b023-59bf-4cda-822a-b773b9e66759 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44551 | 680efe43-5a1f-4c4e-a4fe-916f717f53e7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10561 | ae708bd3-51c5-4d45-8c22-7adf799ad11d | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11599 | 477d8377-3f32-442c-b7df-3b996b035dcf | 06_Reshop_req_res.json |
| 7 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1872 | 1eb773ea-8c53-4a3a-9714-1ad8f7e5d855 | 07_Search_SameDay_Reference_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PAKVRD / gdsPNR "" (Book, KSA); tickets GF-722137054039(Booked)
- cleanup PAKVRD: Void 200 cid 935afc6d-f3ad-4066-90ec-bf33bee05075 ["722137054039:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
