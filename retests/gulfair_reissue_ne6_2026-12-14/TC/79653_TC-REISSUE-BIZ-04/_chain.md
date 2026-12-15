# 79653_TC-REISSUE-BIZ-04 - TC-REISSUE-BIZ-04 - No discount is applied to the reissue amount

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYZKOT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052966(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052918 / exchange 722137052966 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052966 / exchange 722137052966 |
| 5 | Reprice | Business Rule | no discount in the Reprice amounts (AC-10) | PASS | discount fields [null,null,null] |
| 6 | Exchange | Business Rule | no discount in the Exchange amounts (AC-10) | PASS | discount fields [null,null,null] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1821 | fba50e55-2236-4781-b88e-341b4d06ebd2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5327 | 9ca84b2f-965f-4fe4-95b0-effe71f3f2c9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | a4dd7465-e7f4-4fbd-a8fe-230ffe7ee19d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 53647 | 36e329b0-3e47-45d1-87c6-1e9e058614fe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12158 | 45fd12dc-9f88-4739-9331-fa07b7f310fe | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 15076 | fb02b20e-5d7f-40f2-8dfb-38e1c996ab8d | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 18900 | bfbb6e8a-fcb2-4ffb-ac5e-1594f97f28ce | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10539 | fb9471e2-085a-41fc-b552-cd97697ae39f | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 52708 | f7660f65-3788-4385-a291-a29db6db0ab4 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 13826 | 962bd6fa-3ac0-4282-8a71-c5990576f43a | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZKOT / gdsPNR "" (Book, UAE); tickets GF-722137052918(Booked)
- cleanup OYZKOT: first Void 409 (cid 92578579-1049-474e-879e-6e9be86ebe00), retry after 20 s 409 (cid deb5b3c3-581a-467e-ae4d-9b4fb5c58855)
- cleanup OYZKOT: Void 409 cid deb5b3c3-581a-467e-ae4d-9b4fb5c58855 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
