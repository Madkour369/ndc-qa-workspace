# 79501_TC-RETRIEVE-VAL-01 - TC-RETRIEVE-VAL-01 - The pnr returned by Exchange equals the pnr in Retrieve and in the original booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RETRIEVE-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SFARWV (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Validation | Exchange pnr = Retrieve pnr = Book pnr | PASS | book SFARWV / exchange SFARWV / retrieve SFARWV |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1492 | 41647a79-1ea1-47f1-a786-ca412fda9079 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5023 | fd32b9a5-01bb-427b-aa22-270294f8bbe6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 152 | 28dc3067-4f1c-484d-b179-ce24dfa5fd29 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40176 | 6c7173a1-8aa4-4064-9a6b-a16ec4084aa4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9315 | 94ac7262-c1bc-4d74-9c83-fc7d011c83c8 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9711 | b57bd32c-695c-4f20-9102-96253f5025ff | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10576 | 19e8cc8b-38d3-4b46-abb8-bb9432969585 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8757 | dcd14e29-1841-43ab-9261-bb2aa9f1c371 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33527 | ef9e02f4-b7e5-4c5b-8e20-8cb6bb93c6f9 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10970 | 8e5e4003-a35e-4777-b9d4-864c66638441 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFARWV / gdsPNR "" (Book, UAE); tickets GF-722137052398(Booked)
- cleanup SFARWV: first Void 409 (cid 65a6d2de-8189-43d9-ba9e-3aeef22d0d4d), retry after 20 s 409 (cid e64ec7be-e5b2-42e0-a702-44d04a0201ee)
- cleanup SFARWV: Void 409 cid e64ec7be-e5b2-42e0-a702-44d04a0201ee ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
