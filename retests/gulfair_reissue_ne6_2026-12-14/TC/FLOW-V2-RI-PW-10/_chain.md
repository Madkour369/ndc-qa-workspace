# FLOW-V2-RI-PW-10 - FLOW-V2-RI-PW-10 - Pairwise 10: class upgrade (Eco->Bus), 1 ADT + 1 CHD, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYSKMS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052624(Booked), null-722137052625(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052621,722137052714 / exchange 722137052624,722137052625 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-15 / BAH-DXB 2027-01-22; have DXB-BAH 2027-01-15 / BAH-DXB 2027-01-22 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052624,722137052625 / exchange 722137052624,722137052625 |
| 5 | Retrieve | Positive | cabin after exchange BUSINESS | PASS | BUSINESS |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3699 | f93812b6-f839-4171-8f81-87aebfa3493c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6520 | b6071b0a-aee4-4c5d-aabe-fdb139040683 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 172 | 75972a8d-0c72-40c8-9aee-cb72c082584e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43719 | 867d0d0e-8b64-45b9-a5ec-32e8bb5c4d5b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10921 | dcd890ca-d52c-49ed-a9be-baa139406a4d | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11541 | f3cb7430-498d-4b59-83a7-65cf1ba017b1 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4068 | 9877ff3d-033a-43db-b185-d1aa68f51b28 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 14716 | 4f76f3bb-a4c7-4508-a07a-3c106f6fe254 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9078 | 66dcc184-fa1a-477d-9686-8e3017ed5224 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 37115 | 43068cb2-f8b1-49dd-b616-943b1b33a69b | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8954 | 3d155f5a-2382-458e-bd5b-0d947b2148b2 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 3040 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OYSKMS / gdsPNR "" (Book, UAE); tickets GF-722137052621(Booked), GF-722137052714(Booked)
- cleanup OYSKMS: first Void 409 (cid 0c622466-6468-454c-b3a4-2be5fa7fb850), retry after 20 s 409 (cid c734328f-034a-4677-b6cd-6999f630b842)
- cleanup OYSKMS: Void 409 cid c734328f-034a-4677-b6cd-6999f630b842 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
