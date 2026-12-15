# GF-VAL-02 - RT Reshop: invalid date order, RT -> OW, open jaw

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RI-SEARCH-NEG-02, TC-RI-SEARCH-NEG-03; #66441 bug patterns: -
- **Verdict: PASS**
- RT validation
- PNRs: QQVGFI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | inbound date before outbound date rejected (invalid date order) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journey must depart on or after the previous one. 0 offers [QC regrade FAIL -> PASS: rejected with a descriptive 409 BUSINESS_CONFLICT ("Each journey must depart on or after the previous one"), consistent with the other business-rule rejections; no supplier call] |
| 2 | Reshop | Validation | outbound alone moved after the booked inbound rejected (invalid date order) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journey must depart on or after the previous one. 0 offers (inbound booked D+36, outbound requested D+40) |
| 3 | Reshop | Negative | round trip changed to an open jaw (TC-RI-SEARCH-NEG-03) | INFO | HTTP 200 90 offers (accepted = supplier supports open jaw) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3397 | aaed49ba-e383-41d5-afd9-e049feca9dc4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5569 | 1cc950f0-e147-46c3-aaf1-ae555f5ddded | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 5c1505d3-1965-442a-b8f9-fc2b4de1c063 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38298 | 77a8ebe1-f4e9-43cc-9d82-a99d2e4f076f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8908 | aeaf4423-0d90-42e4-8a6f-886233a5ffa1 | 05_Retrieve_req_res.json |
| 6 | Reshop_InboundBeforeOutbound | POST api/v2/Reissue/Reshop | 409 | 3768 | 09977262-9064-4050-84b6-eec4fcefe778 | 06_Reshop_InboundBeforeOutbound_req_res.json |
| 7 | Reshop_OutboundMovedAfterInbound | POST api/v2/Reissue/Reshop | 409 | 3439 | 18695688-232b-412c-a650-66db001c7460 | 07_Reshop_OutboundMovedAfterInbound_req_res.json |
| 8 | Reshop_OpenJaw_BAH-AUH | POST api/v2/Reissue/Reshop | 200 | 12055 | 40385007-1905-459f-9379-d9021589882e | 08_Reshop_OpenJaw_BAH-AUH_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-19T09:40:00
- PNR QQVGFI / gdsPNR "" (Book, UAE); tickets GF-722137052056(Booked)
- cleanup QQVGFI: Void 200 cid dc2dc970-08ed-486b-b5d7-126666fdaef6 ["722137052056:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
