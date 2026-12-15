# 79589_TC-RETRIEVE-BIZ-07 - TC-RETRIEVE-BIZ-07 - baggageDetails and the fare family after Exchange are those of the new offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYUZAG (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | fare family = repriced family | PASS | booked ECONOMY SMART; repriced ECONOMY FLEX; retrieve ECONOMY FLEX |
| 2 | Retrieve | Business Rule | baggageDetails = repriced offer baggage | FAIL | retrieve [] / reprice [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1374 | e42058a4-616c-46a4-bc0e-e92dd48af524 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5140 | ad7d731b-6af1-4129-9c18-4694bb0da1a3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 78de3897-4aab-476e-9f57-9ac73aa8ccd3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41146 | d80c23f7-f9b7-4edf-aee5-baac3bc2ca70 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11845 | e5be5ad4-3549-4387-9cf6-84a6747009ac | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10467 | 9fd52cb8-c066-4316-b625-d90be51862c2 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9755 | c64c3491-4d74-4685-b942-5b4cd262d124 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8259 | e66168c6-737a-4483-b8da-9bdf071bcf1b | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36925 | a753beeb-53de-412a-8de7-c7353a837ff2 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8382 | c7f06fe0-ea33-4d3a-a123-dad9ff04ed36 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYUZAG / gdsPNR "" (Book, UAE); tickets GF-722137052577(Booked)
- cleanup OYUZAG: first Void 409 (cid 1785c37d-e167-49b1-a01b-e445b85adfd9), retry after 20 s 409 (cid 79d7722b-a9ce-452c-9f15-d676029dcd09)
- cleanup OYUZAG: Void 409 cid 79d7722b-a9ce-452c-9f15-d676029dcd09 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
