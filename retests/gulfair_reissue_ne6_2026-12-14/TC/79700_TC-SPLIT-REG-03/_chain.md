# 79700_TC-SPLIT-REG-03 - TC-SPLIT-REG-03 - A supplier without split support accepts paxIds that cover every passenger and returns originalPnr null

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-SPLIT-REG-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OXSTKP (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Reshop accepted (HTTP 200 with offers) | PASS | HTTP 200; 20 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1","PAX2"]}] |
| 2 | Exchange | Regression | HTTP 200, same PNR, every passenger reissued, originalPnr null | PASS | HTTP 200; pnr OXSTKP; originalPnr absent (treated as null); after {"PAX1":"722137052905","PAX2":"722137052906"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1379 | ead3f9e2-afa4-403c-94d5-6175fbc2054b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5141 | 3ba69de6-4665-458a-9e53-da546619f750 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 352cbf3c-8951-4bae-914b-c2af0958ad5b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43310 | bba74e5f-9ef5-4e35-8884-5f34b6b19a5f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10418 | f2f76fba-061d-4172-9db5-68855e82a993 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeAllPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 10529 | 1c70b3a1-db6b-4be6-8632-0abfa093ec73 | 06_Retrieve_BeforeAllPaxIds_req_res.json |
| 7 | Reshop_AllPaxIds | POST api/v2/Reissue/Reshop | 200 | 10119 | 6a5ab94a-8441-4273-8577-4902a09850d6 | 07_Reshop_AllPaxIds_req_res.json |
| 8 | Reprice_AllPaxIds | POST api/v2/Reissue/Reprice | 200 | 8993 | e3281369-bb1f-4094-9995-31f85cf991df | 08_Reprice_AllPaxIds_req_res.json |
| 9 | Exchange_AllPaxIds | POST api/v2/Reissue/Exchange | 200 | 33346 | 87b47c2c-9c5a-477b-93da-77fce56bc033 | 09_Exchange_AllPaxIds_req_res.json |
| 10 | Retrieve_AfterAllPaxIds | POST api/v2/FlightBooking/Retrieve | 200 | 9630 | 6e413b30-c960-4e8b-985a-4f460c88f320 | 10_Retrieve_AfterAllPaxIds_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXSTKP / gdsPNR "" (Book, UAE); tickets GF-722137052805(Booked), GF-722137052806(Booked)
- cleanup OXSTKP: first Void 409 (cid db201f94-d6b2-4029-a43c-fc514e51826d), retry after 20 s 409 (cid 33850182-d91b-43c7-bff7-4c8b982aa0ed)
- cleanup OXSTKP: Void 409 cid 33850182-d91b-43c7-bff7-4c8b982aa0ed ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
