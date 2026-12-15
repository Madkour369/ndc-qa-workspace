# AM-SPL-NEG-17 - A valid and an unknown passengerId mixed are rejected and nothing moves

- Run: 2026-12-15T14:29:58.819Z -> 2026-12-15T14:30:58.192Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_ValidPlusUnknown 409
- PNRs: 9FOSF8 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | valid + unknown id rejected, nothing moves | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX99' are not on booking 9FOCHT. Use the passenger ids returned by Retrieve for this booking. | a833c682-116d-480b-8569-95f7f7ffe608 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222816(Booked)","PAX3":"3812408222818(Booked)","PAX4":"3812408222817(Booked)"} | b81afaec-cd1c-407a-9ccc-bcc23968c18a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1733 | 93ba205b-c465-4883-80bc-401f1fe1d999 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 876 | 444e3320-a91f-42bf-a100-ea30aef8c058 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | e5e22bcf-0577-4f24-bc9a-24e5f340ff5f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21334 | a62d5328-6fe4-4bb9-8ab3-e287d35c0b7b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6337 | 2d957db9-99e7-40b7-9642-16fc6330c8fc | 05_Retrieve_req_res.json |
| 6 | Split_ValidPlusUnknown | POST api/v2/FlightBooking/Split | 409 | 2846 | a833c682-116d-480b-8569-95f7f7ffe608 | 06_Split_ValidPlusUnknown_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5153 | b81afaec-cd1c-407a-9ccc-bcc23968c18a | 07_Retrieve_After_req_res.json |

## Observations

- offer 43112.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FOSF8 gdsPNR 9FOCHT; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222816(Booked)","PAX3":"3812408222818(Booked)","PAX4":"3812408222817(Booked)"}
- cleanup 9FOSF8: Void 200 cid 63ecce96-760f-43f3-8c7b-b523d083c6b9 ; after: Retrieve 409 => VOIDED/CANCELLED
