# MS-SPL-NEG-02 - Empty paxIds array is handled consistently

- Run: 2026-12-15T12:15:26.851Z -> 2026-12-15T12:16:38.599Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_EmptyPaxIds_Count1 200, Reshop_EmptyPaxIds_Count2 200
- PNRs: ZJF8ZB (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | paxIds [] with count 1 rejected (4xx, no offers) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | cca31125-bfe1-4f72-b510-8ee49ef080c0 |
| 2 | paxIds [] with count 2: rejected, or treated as no ids (200 priced for both adults) | PASS | HTTP 200; ADT+ADT | c80ef1d1-ca2f-43bc-a1b5-c939bb1b164a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1439 | a0fb8597-fcb6-4ddd-b9c0-9eaf5cb8c0a7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 872 | cd2d3615-01f7-4454-be01-3535d667dda6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 231 | 1e2a9ba6-ce63-4952-96c1-21cb5c5e7446 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25621 | 7297cb76-715c-48b5-a3de-c7ec15d9dc69 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7404 | 9375d045-36a1-47aa-b34d-e519f46abfed | 05_Retrieve_req_res.json |
| 6 | Reshop_EmptyPaxIds_Count1 | POST api/v2/Reissue/Reshop | 200 | 8362 | cca31125-bfe1-4f72-b510-8ee49ef080c0 | 06_Reshop_EmptyPaxIds_Count1_req_res.json |
| 7 | Reshop_EmptyPaxIds_Count2 | POST api/v2/Reissue/Reshop | 200 | 7644 | c80ef1d1-ca2f-43bc-a1b5-c939bb1b164a | 07_Reshop_EmptyPaxIds_Count2_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF8ZB gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758693(Booked)","PAX3":"772453758694(Booked)"}
- cleanup ZJF8ZB: Void 200 cid dc0aa477-a83d-4bb1-b080-26f0a9cfa8e0 ; after: Retrieve 409 => VOIDED/CANCELLED
