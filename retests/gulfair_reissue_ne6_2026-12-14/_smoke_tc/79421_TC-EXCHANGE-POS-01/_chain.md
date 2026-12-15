# 79421_TC-EXCHANGE-POS-01 - TC-EXCHANGE-POS-01 - Committing a repriced date-change offer returns the pnr, selectedOffer and new tickets

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-EXCHANGE-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYQFER (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | HTTP 200 with pnr, selectedOffer and new tickets | PASS | HTTP 200; pnr OYQFER; tickets null-722137052314(Booked) |
| 2 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052314(Booked) |
| 3 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052226 / exchange 722137052314 |
| 4 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 5 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052314 / exchange 722137052314 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1364 | 8032f049-cd76-40c4-a739-83c01f56fc91 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5193 | 15f8002f-30da-468d-b672-65815c44a2a9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | b3530eb9-3756-449c-a986-634a732f403f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38329 | 49fa09ad-b0e0-495c-9922-831d75a988c9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8838 | 9c08e1db-221e-4683-91da-649490d459c9 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8826 | 69c85366-7b8b-4717-bc9e-2ade6b981b0e | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9917 | ff792c5d-335c-4cd0-a896-aa6d8cc605c1 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7925 | 6e7388d2-213f-43f1-a50f-dcc17f60b407 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31060 | a0088ec7-85b7-4021-8464-4ed8b05862b5 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7833 | a71eefc1-d394-40ea-8b6f-938783340a77 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYQFER / gdsPNR "" (Book, UAE); tickets GF-722137052226(Booked)
- cleanup OYQFER: first Void 409 (cid 2b09f090-13d8-4473-bb20-471d98510b12), retry after 20 s 409 (cid 98282f6e-81b0-42a0-bf7e-0147ccc97c8c)
- cleanup OYQFER: Void 409 cid 98282f6e-81b0-42a0-bf7e-0147ccc97c8c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
