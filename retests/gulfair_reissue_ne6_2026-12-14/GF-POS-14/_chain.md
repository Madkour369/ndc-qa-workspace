# GF-POS-14 - Paid baggage/meal bought at booking, then date-change reissue

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-01; #66441 bug patterns: -
- **Verdict: BLOCKED**
- BLOCKED by design: Gulf Air (TPConnects) bookings holding a seat or paid ancillary cannot be exchanged; Eligibility isChangeable false and Reshop 409 BUSINESS_CONFLICT "TPConnects does not exchange orders with ancillaries".
- PNRs: QWCTGH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Book | Positive | Book with an ancillary | PASS | ancillaries {"PAX1":{"segmentsSelectedAncillaries":{},"journyesSelectedAncillaries":{"GF-GF501-1":[{"serviceCode":"BG-ATP","price":{"amount":150,"currency":"AED"},"description":"PREPAID EXCESS BAG PER 5KG GF","ad |
| 2 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | INFO | HTTP 200 {"isChangeable":false} [QC regrade FAIL -> INFO: by design: the API states "TPConnects does not exchange orders with ancillaries" (BUSINESS_CONFLICT) and Eligibility consistently returns isChangeable false for bookings with a seat or paid bag] |
| 3 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | INFO | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries.; 0 offers [QC regrade FAIL -> INFO: by design: the API states "TPConnects does not exchange orders with ancillaries" (BUSINESS_CONFLICT) and Eligibility consistently returns isChangeable false for bookings with a seat or paid bag] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1335 | 3139945d-3edb-4b52-bcfb-c013f5101184 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5060 | 2df8d4dc-c810-41f7-a43e-baf28a6665dd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | e3f67b02-1841-464f-b71e-fd6ffab673b3 | 03_AddPassengerDetails_req_res.json |
| 4 | GetAncillary | POST api/v2/Ancillary/GetAncillary | 200 | 1871 | 01261e56-545f-41d3-aeb7-2726cc744d49 | 04_GetAncillary_req_res.json |
| 5 | Book | POST api/v2/FlightBooking/Book | 200 | 46424 | 61eb4db6-b4a8-4e14-a748-59493f80a09c | 05_Book_req_res.json |
| 6 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9509 | 052684a0-df3e-4214-9b4c-802d5bc85a6f | 06_Retrieve_req_res.json |
| 7 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10022 | 3ca8f6e9-1c2c-42b4-9673-d9e3feabb5b0 | 07_Retrieve_BeforeReissue_req_res.json |
| 8 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3822 | c88dcf2e-0f22-44e0-9fae-a3cb5019c3e5 | 08_Eligibility_req_res.json |
| 9 | Reshop | POST api/v2/Reissue/Reshop | 409 | 3996 | e2e9005f-a96a-4d8d-b261-930211371a53 | 09_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- ancillaries chosen: Baggage:BG-ATP 150 AED
- PNR QWCTGH / gdsPNR "" (Book, UAE); tickets GF-722137052036(Booked)
- cleanup QWCTGH: Void 200 cid f1f260c7-eee1-435d-99a8-70ee3829b79b ["722137052036:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
