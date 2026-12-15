# AM-SPL-BND-01 - 100 passengerIds and count out of range

- Run: 2026-12-15T14:34:28.404Z -> 2026-12-15T14:35:23.979Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split boundary; type: Boundary
- **Verdict: PASS**
- Split_100Ids 400, Split_Count0 400, Split_Count10 400
- PNRs: 9FP5TL (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | 100 ids rejected 400 within 60 s | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Count must equal the number of PassengerIds for passenger type ADT: Count is 9 but 100 ids are listed. / PredicateValidator: At most 8 passengers can be split off a booking in one request. Split the others in a second request. in 273 ms | 6bb7a093-9260-4d99-96e6-971981c95b1a |
| 2 | count 0 rejected 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SplitPassengers[0].Count: Passenger count must be between 1 and 9 | fd45dc40-5e7e-47be-bbbb-aa713f7c1e43 |
| 3 | count 10 rejected 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SplitPassengers[0].Count: Passenger count must be between 1 and 9 | d795800d-f6f9-4094-a079-6cf415d490cb |
| 4 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222830(Booked)","PAX3":"3812408222831(Booked)"} | 28785a39-4133-4a72-b01c-f45878eca3ee |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1581 | 82fc8b0d-583b-48f0-9eba-301d17b52588 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 705 | 7a3c772e-f77e-4123-93f2-afd88a7895db | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | a443107d-e237-4823-bfd6-dd4194e68bdc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22686 | 0746cc68-df46-4dfa-b6d5-9c2b8fdf9485 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6279 | 71b92405-67fb-44ee-8742-0e4a48adadcf | 05_Retrieve_req_res.json |
| 6 | Split_100Ids | POST api/v2/FlightBooking/Split | 400 | 273 | 6bb7a093-9260-4d99-96e6-971981c95b1a | 06_Split_100Ids_req_res.json |
| 7 | Split_Count0 | POST api/v2/FlightBooking/Split | 400 | 190 | fd45dc40-5e7e-47be-bbbb-aa713f7c1e43 | 07_Split_Count0_req_res.json |
| 8 | Split_Count10 | POST api/v2/FlightBooking/Split | 400 | 167 | d795800d-f6f9-4094-a079-6cf415d490cb | 08_Split_Count10_req_res.json |
| 9 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4671 | 28785a39-4133-4a72-b01c-f45878eca3ee | 09_Retrieve_After_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FP5TL gdsPNR 9FOREE; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222830(Booked)","PAX3":"3812408222831(Booked)"}
- cleanup 9FP5TL: Void 200 cid c8814e9d-83ed-4a31-aa58-daccac65f9cf ; after: Retrieve 409 => VOIDED/CANCELLED
