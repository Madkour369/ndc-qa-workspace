# GF-POS-13 - Seat bought at booking, then date-change reissue: seat handling after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-01; #66441 bug patterns: -
- **Verdict: BLOCKED**
- BLOCKED by design: Gulf Air (TPConnects) bookings holding a seat or paid ancillary cannot be exchanged; Eligibility isChangeable false and Reshop 409 BUSINESS_CONFLICT "TPConnects does not exchange orders with ancillaries".
- PNRs: QQOBXU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Book | Positive | Book with a seat | PASS | seats {"PAX1":{"GF-GF501-GF501-2027011307-2027011308-O":{"cellCode":"17A","price":{"amount":0,"currency":"AED"}}}} |
| 2 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | INFO | HTTP 200 {"isChangeable":false} [QC regrade FAIL -> INFO: by design: the API states "TPConnects does not exchange orders with ancillaries" (BUSINESS_CONFLICT) and Eligibility consistently returns isChangeable false for bookings with a seat or paid bag] |
| 3 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | INFO | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries.; 0 offers [QC regrade FAIL -> INFO: by design: the API states "TPConnects does not exchange orders with ancillaries" (BUSINESS_CONFLICT) and Eligibility consistently returns isChangeable false for bookings with a seat or paid bag] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1294 | 898f4fc6-02de-4b8b-b236-0ae58153ae8d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5030 | 8fe8fd0d-70ea-461d-8599-b8efb44dcbe2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | b4b4fab1-fafc-4fe7-9637-7d29e2de1e1c | 03_AddPassengerDetails_req_res.json |
| 4 | SeatMap | POST api/v2/SeatMap/Seat | 200 | 3054 | 15280504-5325-49a7-833c-cb36cf38cb7d | 04_SeatMap_req_res.json |
| 5 | Book | POST api/v2/FlightBooking/Book | 200 | 46974 | e46e5364-9015-4ac2-9803-f54c2b6a1786 | 05_Book_req_res.json |
| 6 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9607 | 3b30f640-822f-4659-be07-761292a700af | 06_Retrieve_req_res.json |
| 7 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9904 | a489b5cc-999f-4f0d-8aaf-b31f7f55ebff | 07_Retrieve_BeforeReissue_req_res.json |
| 8 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3732 | d48f8f5a-91be-4f35-98e7-3e19442174ff | 08_Eligibility_req_res.json |
| 9 | Reshop | POST api/v2/Reissue/Reshop | 409 | 3732 | ebb3c81a-2bf4-4ee5-b40d-9be93feada7c | 09_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- seat chosen: 17A (AvailableFree)
- PNR QQOBXU / gdsPNR "" (Book, UAE); tickets GF-722137052109(Booked)
- cleanup QQOBXU: Void 200 cid d1b5346d-03a0-485b-b6d8-55db560f7b63 ["722137052109:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
