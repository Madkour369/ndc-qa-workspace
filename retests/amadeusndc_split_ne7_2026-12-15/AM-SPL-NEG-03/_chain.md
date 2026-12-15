# AM-SPL-NEG-03 - Duplicate passengerIds are rejected

- Run: 2026-12-15T14:26:31.261Z -> 2026-12-15T14:27:27.385Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_DuplicateIds 400
- PNRs: 9FNG3C (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | the same id twice rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: A passenger id is listed more than once. List each passenger id once, under its own passenger type. | ad6e84a3-9cc6-4aee-a7ed-23aa76757102 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222798(Booked)","PAX3":"3812408222800(Booked)","PAX4":"3812408222799(Booked)"} | 8b414698-cd7a-43b1-adb6-dc04b6b39ffb |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2087 | d1dcbe5f-fd7e-40c0-801e-3f397028fe6e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 733 | 906e4068-7217-4341-952e-21ddf8b7cace | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 135 | 51a63fe6-10fc-418b-b23c-ed5961394040 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18476 | 2d8a2750-995e-4413-90b2-2a9fed5021a2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6451 | 4bd39fbe-a309-4ca3-a9fe-7ce52b723c0d | 05_Retrieve_req_res.json |
| 6 | Split_DuplicateIds | POST api/v2/FlightBooking/Split | 400 | 126 | ad6e84a3-9cc6-4aee-a7ed-23aa76757102 | 06_Split_DuplicateIds_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5159 | 8b414698-cd7a-43b1-adb6-dc04b6b39ffb | 07_Retrieve_After_req_res.json |

## Observations

- offer 43112.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FNG3C gdsPNR 9FMIYC; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222798(Booked)","PAX3":"3812408222800(Booked)","PAX4":"3812408222799(Booked)"}
- cleanup 9FNG3C: Void 200 cid a4a30035-d194-4ed3-9fb9-4600407fd3f5 ; after: Retrieve 409 => VOIDED/CANCELLED
