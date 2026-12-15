# 79446_TC-EXCHANGE-NEG-02 - TC-EXCHANGE-NEG-02 - A second Exchange with the same repriced offer is rejected and issues no second ticket set

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-02; #66441 bug patterns: GF-BUG-10
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYKYOL (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | second Exchange rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Negative | one ticket set only (Retrieve tickets = first Exchange tickets) | PASS | first null-722137052353(Booked) / second GF-722137052353(Booked) / retrieve GF-722137052353(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1415 | 8d33c9c9-cff0-4c4f-9b1d-ab471e4ed6e5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5114 | fe843c88-6b7f-4176-a607-f9f0ac2a17c9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | d8594e01-b5f5-4f03-b46f-8494e7a81831 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39774 | 3c465a4c-6cfa-415a-a2c1-e278902e1d9f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10568 | eb9473f2-55b6-4989-8242-44ff22785502 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10090 | b657a0b4-943d-4297-b6a7-4e0a1efd8502 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11521 | d3828407-2d52-41eb-9aa3-5f44ddb93268 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8605 | 63508188-7472-4f02-af56-258957ee7817 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30624 | 7c0f3019-2494-4c4a-9910-4ae5136d4caf | 09_Exchange_req_res.json |
| 10 | Exchange_Second | POST api/v2/Reissue/Exchange | 200 | 23880 | 7909e1ef-8a91-4a0f-93c7-2334c5909776 | 10_Exchange_Second_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10564 | 01161003-0b2d-4c69-a20b-9651d0b5f1e6 | 11_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYKYOL / gdsPNR "" (Book, UAE); tickets GF-722137052348(Booked)
- cleanup OYKYOL: first Void 409 (cid 30a60538-45c9-4d0b-babd-ddeb8fac60db), retry after 20 s 409 (cid 7febefec-85ea-4379-9a7f-adffae7302d9)
- cleanup OYKYOL: Void 409 cid 7febefec-85ea-4379-9a7f-adffae7302d9 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
