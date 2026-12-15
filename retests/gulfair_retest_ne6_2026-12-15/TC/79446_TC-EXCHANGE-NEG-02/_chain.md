# 79446_TC-EXCHANGE-NEG-02 - TC-EXCHANGE-NEG-02 - A second Exchange with the same repriced offer is rejected and issues no second ticket set

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-02; #66441 bug patterns: GF-BUG-10
- **Verdict: FAIL**
- HTTP 200
- PNRs: PAHMBQ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | second Exchange rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Negative | one ticket set only (Retrieve tickets = first Exchange tickets) | PASS | first GF-722137053586(Booked) / second GF-722137053586(Booked) / retrieve GF-722137053586(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7642 | 439ca603-2744-49b1-8c31-d4915cadeeaa | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5215 | cf33c838-a546-4a9e-bfb6-532a869b8998 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 316 | 8bc72bb8-1aa5-4db3-b0f4-087b9672fd97 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49658 | b929b42b-4161-4e39-804d-478618da238f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11390 | 699aadf5-4d0f-40a5-a642-74bb632055e4 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9902 | cbc54200-af45-49b2-bc3a-6a96e53159e7 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10147 | 45532369-4442-45cf-92a2-92ffd1f3960e | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7523 | 10154b4b-e597-4532-9534-4a8ae5a0b456 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32969 | 2ceb3d4e-4285-4fee-8ef4-dca0c361859c | 09_Exchange_req_res.json |
| 10 | Exchange_Second | POST api/v2/Reissue/Exchange | 200 | 27851 | df0cb72e-c99c-4dd7-9912-85113c0e1f29 | 10_Exchange_Second_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 11130 | 537a0c9b-5937-4394-a9b1-6d120582dd08 | 11_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PAHMBQ / gdsPNR "" (Book, UAE); tickets GF-722137053583(Booked)
- cleanup PAHMBQ: first Void 409 (cid 63dca4e6-20f0-4093-9dff-5ea39b616697), retry after 20 s 409 (cid 3b0188cf-fff8-4e1b-9d69-1aa06ecca1f2)
- cleanup PAHMBQ: Void 409 cid 3b0188cf-fff8-4e1b-9d69-1aa06ecca1f2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
