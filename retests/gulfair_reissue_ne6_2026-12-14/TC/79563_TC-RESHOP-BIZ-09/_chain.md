# 79563_TC-RESHOP-BIZ-09 - TC-RESHOP-BIZ-09 - Reshop offer priceDetails equal the V2 Search price for the same flight and fare family

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-09; #66441 bug patterns: GF-BUG-05
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYERCX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | priceDetails.totalAmount = Search totalAmount for the same flight and family | FAIL | 20/20 differ; e.g. ECONOMY SMART reshop 0 vs search 920; ECONOMY FLEX reshop 140 vs search 1060 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1322 | c6eddc0f-7e86-478f-9f9f-8d37e74af85e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5043 | 88328468-3efd-4b6b-8044-56c69cad2bbe | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | 8f9afe91-6123-40c2-a6c1-24dff50b940a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42653 | e8baa0c6-04b8-42c5-9609-4b9af9461e62 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8830 | 304b986a-9a3f-4d81-91b7-485982bbc511 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10452 | aa24021d-65c3-4bcb-948d-f44df879a83b | 06_Reshop_req_res.json |
| 7 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1606 | 93029761-b08f-4e2b-8f9a-65850b127c5a | 07_Search_SameDay_Reference_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYERCX / gdsPNR "" (Book, UAE); tickets GF-722137052563(Booked)
- cleanup OYERCX: Void 200 cid b59b75a0-a572-4342-85e6-efd284b965a1 ["722137052563:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
