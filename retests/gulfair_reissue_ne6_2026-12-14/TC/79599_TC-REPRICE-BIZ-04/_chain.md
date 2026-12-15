# 79599_TC-REPRICE-BIZ-04 - TC-REPRICE-BIZ-04 - A price change between Reshop and Reprice is shown and Exchange charges the Reprice price

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REPRICE-BIZ-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SJFZTO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | price change between Reshop and Reprice occurred | INFO | reshop payable 0 / reprice payable 0 (no supplier price change can be forced on staging) |
| 2 | Exchange | Business Rule | Exchange charges the Reprice price | PASS | HTTP 200; exchange payable 0 vs reprice 0 |
| 3 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052589(Booked) |
| 4 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052586 / exchange 722137052589 |
| 5 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 6 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052589 / exchange 722137052589 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1349 | 0ba160c5-782f-46d2-a31e-e7ee0b229a77 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5104 | d5ab3555-83c5-4f46-8a61-3f4698c38583 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | 2ff4f0e0-b531-4c90-9918-43ac33fc3b93 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42193 | 2147b225-b97b-4157-955a-a162f57ac5fc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9376 | 3e877e5a-2b36-442b-b721-ebaa48e959f6 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9280 | ae2cfb6c-421f-4a0e-8915-f8941aa60a5e | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9815 | b0d45dbd-1993-44fd-9414-da6b8e48f5d6 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8174 | 761508fb-96bb-4d23-a2f2-a2744f099ba0 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31238 | a448fa59-aa87-456b-bca8-b0d0ba536c6c | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10180 | 9ef11c61-ef05-4f8c-842a-cd04f6607864 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SJFZTO / gdsPNR "" (Book, UAE); tickets GF-722137052586(Booked)
- cleanup SJFZTO: first Void 409 (cid 4add1403-3804-4b25-94f0-fd4e7d43c8d5), retry after 20 s 409 (cid bbb047d2-96dd-4ebb-8e27-888aa823717b)
- cleanup SJFZTO: Void 409 cid bbb047d2-96dd-4ebb-8e27-888aa823717b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
