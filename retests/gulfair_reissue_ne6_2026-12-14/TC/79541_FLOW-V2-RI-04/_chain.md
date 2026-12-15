# 79541_FLOW-V2-RI-04 - FLOW-V2-RI-04 - A destination change (BAH-DXB -> BAH-AUH) completes end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHODX (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052559(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052557 / exchange 722137052559 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want BAH-AUH 2027-01-20; have BAH-AUH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052559 / exchange 722137052559 |
| 5 | Reprice | Business Rule | taxes recalculated for the new destination (tax total differs or tax lines change) | PASS | tax before 355 / after 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1589 | 0b3382ff-0d65-41b5-b3a2-451dae9d9b8b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5085 | c2ffa246-edc5-4e0b-b044-5c621bfac74f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | c94baffc-2af7-421c-8c54-9e5fcb5ed209 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40835 | fc0c0f03-36d0-4fb4-a3fd-cd1b8a47f883 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10319 | 8bc34320-a774-44c6-8a6e-eba5e0eaf48d | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10632 | f67d16a1-1c15-4cea-bc3a-103da571d53c | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4240 | 83720454-0952-4538-875c-6d7d0eaee4ac | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9683 | bbc00657-5c49-4d2b-8a7e-242f5bf1d5f6 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8965 | db24f754-ddf4-4132-80dd-6d2f514b76bf | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31199 | 9329a352-66ed-471b-a73e-2d9310488fae | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8717 | d3e0b1ec-b2ca-4c5d-a4bd-bebfca99525a | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR OYHODX / gdsPNR "" (Book, UAE); tickets GF-722137052557(Booked)
- cleanup OYHODX: first Void 409 (cid 72565a15-ee0c-4071-9c0c-3be969c6cbd3), retry after 20 s 409 (cid 4bfbaddc-e1e1-4f1b-95d3-bf61477b80b1)
- cleanup OYHODX: Void 409 cid 4bfbaddc-e1e1-4f1b-95d3-bf61477b80b1 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
