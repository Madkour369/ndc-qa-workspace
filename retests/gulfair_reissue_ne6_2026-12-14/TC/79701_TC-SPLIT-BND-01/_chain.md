# 79701_TC-SPLIT-BND-01 - TC-SPLIT-BND-01 - paxIds on a one-passenger booking is a whole-booking reissue

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-SPLIT-BND-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SIVZQJ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | Reshop accepted (HTTP 200 with offers) | PASS | HTTP 200; 20 offers priced for ADTx1; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]}] |
| 2 | Exchange | Boundary | whole-booking reissue on the same PNR | PASS | HTTP 200; pnr SIVZQJ; after {"PAX1":"722137053305"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1268 | 116bf50d-e444-4193-8a73-94e07d302f33 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4984 | 489ab9e2-5522-49b0-ac07-b08b8a7075de | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | 77ed549a-bc1e-4f26-8ea2-1aaad083d6c5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39093 | 93ba59fb-527a-4d95-ac1a-309a45f061fd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8910 | ea9e3a7d-64e8-48b5-b972-be953cfbabfb | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeOnePaxId | POST api/v2/FlightBooking/Retrieve | 200 | 9635 | d7a7366a-7977-4499-870e-faa3d3e44483 | 06_Retrieve_BeforeOnePaxId_req_res.json |
| 7 | Reshop_OnePaxId | POST api/v2/Reissue/Reshop | 200 | 10843 | 889f02e9-3114-4aa5-b1b8-34a806373002 | 07_Reshop_OnePaxId_req_res.json |
| 8 | Reprice_OnePaxId | POST api/v2/Reissue/Reprice | 200 | 8205 | 846c50f4-3043-439d-8ee5-156d2d93475a | 08_Reprice_OnePaxId_req_res.json |
| 9 | Exchange_OnePaxId | POST api/v2/Reissue/Exchange | 200 | 30713 | bc8f0c4f-ee99-4053-881e-93357d870878 | 09_Exchange_OnePaxId_req_res.json |
| 10 | Retrieve_AfterOnePaxId | POST api/v2/FlightBooking/Retrieve | 200 | 8385 | 156c9e15-f8aa-4fed-9686-ac8f3e5e5f56 | 10_Retrieve_AfterOnePaxId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SIVZQJ / gdsPNR "" (Book, UAE); tickets GF-722137053302(Booked)
- cleanup SIVZQJ: first Void 409 (cid d2b6f9d6-56f0-45ce-a3c5-383bef6a2c3e), retry after 20 s 409 (cid e9c7ee01-2b9e-4a9f-92d5-307a0fab3ca7)
- cleanup SIVZQJ: Void 409 cid e9c7ee01-2b9e-4a9f-92d5-307a0fab3ca7 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
