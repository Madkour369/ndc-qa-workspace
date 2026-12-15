# 79590_TC-RETRIEVE-BIZ-08 - TC-RETRIEVE-BIZ-08 - voidCapability after Exchange matches whether Void succeeds

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-08; #66441 bug patterns: GF-BUG-08
- **Verdict: PASS**
- HTTP 200
- PNRs: OXLCFS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | voidCapability agrees with the actual Void result | PASS | voidCapability "VoidNotAllowed"; Void HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available -> voided false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1355 | 68a39165-9fd6-4e00-82a6-09a2061da629 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5183 | 72f98188-ba41-4252-9193-d1aae0376976 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | 3e0b3cb8-e980-457b-91e0-8c00c5d2e79e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42239 | a0148cab-d4db-4f47-807d-657556ef8601 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10601 | bf94e572-caaf-4bd3-a62d-2c4f372185bf | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9706 | 99a3cc7d-0c0b-4ce2-af05-4b6ad66d8b5f | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9782 | 793a25a0-1122-4610-9b27-9ad67d030269 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7999 | 5cd12ac5-c3d8-4a61-b026-9d2dbfde5141 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 35271 | b9b8076f-8efd-470f-ad53-27f30d854642 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11069 | 6ee652ad-26e3-4401-9ff1-67b147271ce4 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9431 | 2852917b-cd48-434b-b394-ab0023fc4462 | 11_Retrieve_BeforeVoid_req_res.json |
| 12 | Void | POST api/v2/FlightBooking/Void | 409 | 422 | b219b79a-1d39-4ab8-ab5a-b579bb8a6ed5 | 12_Void_req_res.json |
| 13 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 7846 | 57fd990b-0b96-4dd9-bdf8-f16ea374063d | 13_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXLCFS / gdsPNR "" (Book, UAE); tickets GF-722137052464(Booked)
- cleanup OXLCFS: Void 409 cid b219b79a-1d39-4ab8-ab5a-b579bb8a6ed5 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup OXLCFS: first Void 409 (cid f866436a-8b89-4236-87a2-5cb951ca0b1a), retry after 20 s 409 (cid 0151e741-4cc8-43c4-ad83-2745ab584cde)
- cleanup OXLCFS: Void 409 cid 0151e741-4cc8-43c4-ad83-2745ab584cde ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
