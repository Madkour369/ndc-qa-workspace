# AM-SPL-NEG-08 - splitPassengers missing or empty

- Run: 2026-12-15T14:08:51.901Z -> 2026-12-15T14:09:52.027Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS** (re-graded from FAIL: raw-payload detector fix)
- Split_NoSplitPassengers 400, Split_EmptySplitPassengers 400
- PNRs: 9FJUKA (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | splitPassengers missing rejected 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SplitPassengers: Enter at least one passenger type with the ids of the passengers to move | 62ea6af0-267c-403e-bc12-52b0e4c77ff0 |
| 2 | splitPassengers [] rejected 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SplitPassengers: Enter at least one passenger type with the ids of the passengers to move | a024a45f-1c05-4e39-9530-e21054036815 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222699(Booked)","PAX3":"3812408222700(Booked)"} | edaa6101-ec2a-4c01-ba62-ed3717bb4c5b |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7147 | 7b06fb57-e2ee-4d85-a6e1-02901d57c02a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2855 | e05dddc1-bcff-4cc2-b06c-98bedbc0bb33 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 284 | c15f54d7-a7f0-4695-9b06-ea93d6e0ca97 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20893 | 83f81b46-9aca-4419-8b0b-f5b3514f60a2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5643 | 5287575d-00b2-4cf5-951d-8485d24e14ee | 05_Retrieve_req_res.json |
| 6 | Split_NoSplitPassengers | POST api/v2/FlightBooking/Split | 400 | 130 | 62ea6af0-267c-403e-bc12-52b0e4c77ff0 | 06_Split_NoSplitPassengers_req_res.json |
| 7 | Split_EmptySplitPassengers | POST api/v2/FlightBooking/Split | 400 | 122 | a024a45f-1c05-4e39-9530-e21054036815 | 07_Split_EmptySplitPassengers_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5099 | edaa6101-ec2a-4c01-ba62-ed3717bb4c5b | 08_Retrieve_After_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJUKA gdsPNR 9FL5JU; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222699(Booked)","PAX3":"3812408222700(Booked)"}
- cleanup 9FJUKA: Void 200 cid d9558758-3143-4c8e-b481-13148c8bb56e ; after: Retrieve 409 => VOIDED/CANCELLED
