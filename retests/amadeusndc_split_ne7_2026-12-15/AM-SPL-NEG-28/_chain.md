# AM-SPL-NEG-28 - Split of a one-passenger booking

- Run: 2026-12-15T14:33:37.465Z -> 2026-12-15T14:34:28.402Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split rule; type: Negative
- **Verdict: PASS**
- Split_OnlyPassenger 409
- PNRs: 9FOBJM (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split of the only passenger rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: At least one passenger must stay on booking 9FOHTE; to change every passenger, use the booking as it is. | d1e64f28-a7d6-47f0-9bf5-fbffc8f58e30 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2"]; tickets {"PAX2":"3812408222828(Booked)"} | 6ae90a7b-4187-4e0e-b52c-a8f00e2f5ceb |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2024 | f965ee7c-d33e-4340-8527-e933e162b953 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 691 | d2969bb3-7020-46b7-b366-5c1cb1603007 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 145 | 14c4ae89-1067-404f-9ffe-960d296c6827 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18055 | 4f2865df-051d-4bc5-a2be-b4848e4c5f29 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5872 | 3c144a20-48bd-418b-b6d5-c2bb4484cf58 | 05_Retrieve_req_res.json |
| 6 | Split_OnlyPassenger | POST api/v2/FlightBooking/Split | 409 | 3226 | d1e64f28-a7d6-47f0-9bf5-fbffc8f58e30 | 06_Split_OnlyPassenger_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4000 | 6ae90a7b-4187-4e0e-b52c-a8f00e2f5ceb | 07_Retrieve_After_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FOBJM gdsPNR 9FOHTE; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222828(Booked)"}
- cleanup 9FOBJM: Void 200 cid 73f4e61e-3e9c-4850-8c96-69d499884fe5 ; after: Retrieve 409 => VOIDED/CANCELLED
