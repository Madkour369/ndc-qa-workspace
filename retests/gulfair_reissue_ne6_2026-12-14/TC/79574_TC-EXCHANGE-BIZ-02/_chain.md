# 79574_TC-EXCHANGE-BIZ-02 - TC-EXCHANGE-BIZ-02 - The amount charged by Exchange equals the Reprice totalPayable

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OWGRPF (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Business Rule | Exchange totalPayable = Reprice totalPayable | PASS | HTTP 200; reprice 0 / exchange 0 (exchange modifyPrice present: true) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1375 | ac41a6b6-0c56-4885-b429-0ef54527db27 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4966 | 64f3d746-dee7-43fe-8749-8a6cf4b7a414 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 152 | f859acc7-3e17-41f5-b469-64f3cade79da | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40426 | 158fea68-2ffc-439a-965e-5424e4d4524d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8365 | 64349257-ae52-49c3-9727-1ae9e59bdca8 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9288 | 563a253c-b4ad-4762-999b-0bd0fe65dec4 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11398 | a78ce69a-fd56-47e5-acfe-1206eff65f3b | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8744 | 0cd79532-85c2-4395-8e7d-d33e60a5a369 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 29850 | 00441cf9-b2c6-472e-bc6b-10ec674e5206 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWGRPF / gdsPNR "" (Book, UAE); tickets GF-722137052564(Booked)
- cleanup OWGRPF: first Void 409 (cid 5f3ad755-31f4-4d11-aa72-1a00e5527827), retry after 20 s 409 (cid 766facd0-90e9-4ed9-89f1-c334553eba87)
- cleanup OWGRPF: Void 409 cid 766facd0-90e9-4ed9-89f1-c334553eba87 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
