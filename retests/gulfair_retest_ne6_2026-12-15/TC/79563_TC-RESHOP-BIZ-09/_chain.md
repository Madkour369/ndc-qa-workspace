# 79563_TC-RESHOP-BIZ-09 - TC-RESHOP-BIZ-09 - Reshop offer priceDetails equal the V2 Search price for the same flight and fare family

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-09; #66441 bug patterns: GF-BUG-05
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBSNTI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | priceDetails.totalAmount = Search totalAmount for the same flight and family | FAIL | 20/20 differ; e.g. ECONOMY SMART reshop 0 vs search 920; ECONOMY FLEX reshop 140 vs search 1060 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1642 | b448359b-213c-4f8d-88f7-846ebcc0e1e8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5317 | dfe68e24-2078-4399-8c2e-b06f9aea6866 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 6f4f0c4f-177d-4572-bec9-de1ff3f5be18 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40234 | 909adc33-26b9-4001-bf79-00e906d6d3f6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11276 | c0ad3bfc-811d-4d9e-81fb-925182e3c6ae | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10760 | b7965c25-cc71-4578-a426-e0680d085bb5 | 06_Reshop_req_res.json |
| 7 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1412 | 9b8b7daa-73f2-4f25-9ed1-5b9ec1934b60 | 07_Search_SameDay_Reference_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBSNTI / gdsPNR "" (Book, UAE); tickets GF-722137053490(Booked)
- cleanup PBSNTI: Void 200 cid 1d688791-15f3-49d6-8ab5-be13bcfe7b58 ["722137053490:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
