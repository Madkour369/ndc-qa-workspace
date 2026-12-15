# AM-SPL-NEG-19 - Split under another credentialsSelector (UAE) is rejected

- Run: 2026-12-15T14:30:58.194Z -> 2026-12-15T14:31:54.772Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split selector; type: Negative
- **Verdict: FAIL**
- Split_SelectorUAE 500
- PNRs: 9FNZOD (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split under selector UAE rejected | FAIL | HTTP 500 ServerError / Unknown error occured. Please keep the transaction id as a reference. | e12b17d9-0f3b-4bd4-97fb-b32520b6cd5e |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222819(Booked)","PAX3":"3812408222820(Booked)"} | 0c875d2d-2a1f-4132-b93f-7a88900d0aac |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3440 | 5d5770c4-8f28-4e3a-bee7-250c8197856f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 757 | 33b858ff-1e8e-4fca-855d-add585d8c1f3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | be33ad1a-cda8-46a5-8822-f2fdc8482552 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18612 | 44000969-7647-4648-b45c-9dbe39eac4ce | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8828 | c387ae2f-b024-4989-8fa9-1be66fa83766 | 05_Retrieve_req_res.json |
| 6 | Split_SelectorUAE | POST api/v2/FlightBooking/Split | 500 | 142 | e12b17d9-0f3b-4bd4-97fb-b32520b6cd5e | 06_Split_SelectorUAE_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4582 | 0c875d2d-2a1f-4132-b93f-7a88900d0aac | 07_Retrieve_After_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FNZOD gdsPNR 9FOTQ2; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222819(Booked)","PAX3":"3812408222820(Booked)"}
- cleanup 9FNZOD: Void 200 cid 0299e757-d95c-4bd2-a04e-5446d16c0d35 ; after: Retrieve 409 => VOIDED/CANCELLED
