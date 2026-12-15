# 79502_TC-REISSUE-BIZ-01 - TC-REISSUE-BIZ-01 - A reissue without a split keeps the original PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SBHOGU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Business Rule | Exchange pnr = original pnr | PASS | HTTP 200; original SBHOGU / exchange SBHOGU |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1762 | fc1d4976-2dcb-4c0a-9e9a-e699f76e274d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5311 | 22ecd296-1d19-4206-b3dc-88472b45d3df | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | dbced52c-9018-437e-897f-0e71a44f2e71 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39608 | 3d63409c-814c-4773-a29b-a01b9e480ea0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9293 | 9917ed6c-9559-45b2-96d0-8b9fbc25dde7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10170 | 1b3da201-7637-43c7-8346-6b2ebc21f0b7 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11844 | 5e48882d-43ff-4a1b-9c58-42d50070edfb | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8158 | be279e6b-735b-4e05-8378-d0029d8a8367 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31232 | 1d43890d-ed47-439e-b5b3-7f957f530565 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBHOGU / gdsPNR "" (Book, UAE); tickets GF-722137052291(Booked)
- cleanup SBHOGU: first Void 409 (cid ae2a01a9-076b-45b3-aacb-7cb3d2939b68), retry after 20 s 409 (cid 5f06694e-712a-4bc3-9243-6d106ec576a4)
- cleanup SBHOGU: Void 409 cid 5f06694e-712a-4bc3-9243-6d106ec576a4 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
