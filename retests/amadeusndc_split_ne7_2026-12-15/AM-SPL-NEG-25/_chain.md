# AM-SPL-NEG-25 - passengerIds as a string, not an array

- Run: 2026-12-15T14:32:45.772Z -> 2026-12-15T14:33:37.464Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_IdsAsString 400
- PNRs: 9FOJFE (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | passengerIds as a string rejected 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / splitBookingRequestDto: The splitBookingRequestDto field is required. / $.splitPassengers[0].passengerIds: The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.splitPassengers[0].passengerIds / LineNumber: 0 / BytePositionInLine: 489. | 45ee0925-ce09-4f30-976b-16be0b076329 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222825(Booked)","PAX3":"3812408222826(Booked)"} | 75b4a5ff-afd7-4c8b-83fd-17e49558538d |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1841 | a1039f82-abd3-4ad1-9285-9d72250470e4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 758 | 2f8344bb-c1c3-461e-af49-e6857a338fc5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | c29f8f5c-35cb-4ed1-84f8-305aefed1868 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18256 | e4c8e777-949c-45a8-83bf-65cf835f8aee | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6394 | e2fc5018-737c-45eb-895e-68a35a1c16f3 | 05_Retrieve_req_res.json |
| 6 | Split_IdsAsString | POST api/v2/FlightBooking/Split | 400 | 122 | 45ee0925-ce09-4f30-976b-16be0b076329 | 06_Split_IdsAsString_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4963 | 75b4a5ff-afd7-4c8b-83fd-17e49558538d | 07_Retrieve_After_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FOJFE gdsPNR 9FOCVJ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222825(Booked)","PAX3":"3812408222826(Booked)"}
- cleanup 9FOJFE: Void 200 cid ff6eb36c-a959-419c-b220-b009f21d3d63 ; after: Retrieve 409 => VOIDED/CANCELLED
