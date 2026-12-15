# 79651_FLOW-V2-RI-06 - FLOW-V2-RI-06 - Two reissues in a row on the same PNR complete end to end (D+30 -> D+37 -> D+44)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: FLOW-V2-RI-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200 / HTTP 200
- PNRs: SJYYBB (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052937(Booked) |
| 3 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052915 / exchange 722137052937 |
| 4 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 5 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052937 / exchange 722137052937 |
| 6 | Eligibility | Integration | isChangeable = true after the first reissue | PASS | HTTP 200 {"isChangeable":true} |
| 7 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053026(Booked) |
| 8 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052937 / exchange 722137053026 |
| 9 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-27; have DXB-BAH 2027-01-27 |
| 10 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053026 / exchange 722137053026 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1296 | c508acef-c9e5-4b6b-8527-ae2e0685fe97 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5045 | a96b5fab-4765-4f5e-8374-287e26110021 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | b5553fe2-29d3-4868-b4bb-f1e06616fbf7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42033 | 2e3b418e-f2e4-4812-b369-2e425209b3f8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 18873 | 0fed7450-356c-4408-85bf-cbdab413c5aa | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 7253 | 513011cc-3eaa-4c49-b2cb-a07b29867823 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 14109 | af89840f-d93c-496a-8882-b1d8038b57d8 | 07_Retrieve_BeforeReissue_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13088 | 7e46aa39-9229-42c6-b91e-0c548dffb600 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10744 | 74d08c5d-36f2-4d46-ae2a-7f275e494184 | 09_Reprice_req_res.json |
| 10 | Exchange_1 | POST api/v2/Reissue/Exchange | 200 | 47200 | d8bc31d7-4297-4215-bcf3-78750fdad8e7 | 10_Exchange_1_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 12965 | d0e21211-203b-4cef-8c53-82ffd43c7df5 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Eligibility_2 | POST api/v2/Reissue/Eligibility | 200 | 7798 | e35bec9d-0a20-4228-907c-1903a46e0b36 | 12_Eligibility_2_req_res.json |
| 13 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 14225 | 240892ae-2eb3-44e3-9f05-875bbed14b68 | 13_Retrieve_BeforeReissue_req_res.json |
| 14 | Reshop_2 | POST api/v2/Reissue/Reshop | 200 | 17179 | ef45ce74-17a6-4f35-ab8f-9cc3812a90e8 | 14_Reshop_2_req_res.json |
| 15 | Reprice_2 | POST api/v2/Reissue/Reprice | 200 | 10716 | a9407622-c1a0-4569-a538-2829a7702542 | 15_Reprice_2_req_res.json |
| 16 | Exchange_2 | POST api/v2/Reissue/Exchange | 200 | 47664 | 64b70578-6bba-42b7-9403-1c52aeb98192 | 16_Exchange_2_req_res.json |
| 17 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 13076 | 628f481b-1537-4589-a5c9-308a3bf38865 | 17_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SJYYBB / gdsPNR "" (Book, UAE); tickets GF-722137052915(Booked)
- cleanup SJYYBB: first Void 409 (cid 9e20d789-8d92-41c8-8900-e0cef1ababe4), retry after 20 s 409 (cid a19c2a6a-9d65-4f41-aa94-71c07496bf7d)
- cleanup SJYYBB: Void 409 cid a19c2a6a-9d65-4f41-aa94-71c07496bf7d ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
