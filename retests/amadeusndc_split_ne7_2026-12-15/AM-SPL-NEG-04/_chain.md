# AM-SPL-NEG-04 - count does not match the number of passengerIds

- Run: 2026-12-15T14:21:39.564Z -> 2026-12-15T14:22:32.413Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_Count2_OneId 400, Split_Count1_TwoIds 400
- PNRs: 9FMA3U (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | count 2 with one id rejected 400 (count must equal the number of ids) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Count must equal the number of PassengerIds for passenger type ADT: Count is 2 but 1 ids are listed. | 19820892-c056-46eb-b1b2-ed6ba1348569 |
| 2 | count 1 with two ids rejected 400 | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Count must equal the number of PassengerIds for passenger type ADT: Count is 1 but 2 ids are listed. | 6e8d25b4-c49c-41be-a59d-c438c395b9a8 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222779(Booked)","PAX3":"3812408222781(Booked)","PAX4":"3812408222780(Booked)"} | 8cca8cf8-04fc-4f9c-a24f-33c5b78fc6ca |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1726 | 238c2319-40a6-47cc-bb61-6e534a60db4f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 806 | 834b4dc2-0ec2-43d4-b3b6-2c25d9ea2253 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | efe2103f-8474-4924-ae7a-788190c2f563 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18556 | fe457bcd-8aa4-436d-a2a6-bbc47c7ce291 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6748 | 0f61ef78-c1d0-40bb-ba58-d543a2f6b87f | 05_Retrieve_req_res.json |
| 6 | Split_Count2_OneId | POST api/v2/FlightBooking/Split | 400 | 119 | 19820892-c056-46eb-b1b2-ed6ba1348569 | 06_Split_Count2_OneId_req_res.json |
| 7 | Split_Count1_TwoIds | POST api/v2/FlightBooking/Split | 400 | 125 | 6e8d25b4-c49c-41be-a59d-c438c395b9a8 | 07_Split_Count1_TwoIds_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4689 | 8cca8cf8-04fc-4f9c-a24f-33c5b78fc6ca | 08_Retrieve_After_req_res.json |

## Observations

- offer 45212.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FMA3U gdsPNR 9FN425; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222779(Booked)","PAX3":"3812408222781(Booked)","PAX4":"3812408222780(Booked)"}
- cleanup 9FMA3U: Void 200 cid 5389c4fd-7806-4dd6-a128-44c24acc2b23 ; after: Retrieve 409 => VOIDED/CANCELLED
