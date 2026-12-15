# 79543_FLOW-V2-RI-07 - FLOW-V2-RI-07 - A reissue followed by Void completes and leaves no active ticket

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-07; #66441 bug patterns: GF-BUG-07
- **Verdict: FAIL**
- HTTP 200
- PNRs: OZVSGU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052433(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052543 / exchange 722137052433 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052433 / exchange 722137052433 |
| 5 | Void | Positive | Void after reissue: no active ticket left | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; after GF-722137052433(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1416 | eb966486-03a7-4102-ae06-a9a6aa7b6df5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5340 | 77b834b4-ba49-4f49-9eae-a45549498b44 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 219 | 6d6350a3-7c31-4221-a99b-9b3c3f2d28f2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40485 | 5e6891cd-0925-4391-9556-844c8c3dbe45 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8812 | 583f7154-d833-4677-aa5e-9a74a4a90c1c | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11354 | b84c7e90-7f8a-4b29-8816-e3ce2e6f7fb0 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4523 | 2193ebfb-bc31-4ef2-b366-0fc09eefecb4 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11841 | 2f9608ba-0cf8-461a-9d53-41522319a56e | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8016 | a89d829f-d724-4f0a-841b-bb72359bbe49 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32319 | 76de6583-8e03-47a7-a1d1-c9f97c5b4abf | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8477 | 9e9bbcb5-d2a2-4708-ade8-fc66f09a37bf | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10002 | 1fdbc19e-f471-41e5-9866-fc622214fdef | 12_Retrieve_BeforeVoid_req_res.json |
| 13 | Void | POST api/v2/FlightBooking/Void | 409 | 407 | 3e44612f-ea7b-42fb-9687-485e2fead425 | 13_Void_req_res.json |
| 14 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8468 | b640d6ea-5e9a-4712-be20-c207e32544ce | 14_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZVSGU / gdsPNR "" (Book, UAE); tickets GF-722137052543(Booked)
- cleanup OZVSGU: Void 409 cid 3e44612f-ea7b-42fb-9687-485e2fead425 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup OZVSGU: first Void 409 (cid 536d582d-21b8-4242-9e11-bafa63bd2b63), retry after 20 s 409 (cid e1f67bee-11de-43f8-a6b5-85b98d8080bd)
- cleanup OZVSGU: Void 409 cid e1f67bee-11de-43f8-a6b5-85b98d8080bd ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
