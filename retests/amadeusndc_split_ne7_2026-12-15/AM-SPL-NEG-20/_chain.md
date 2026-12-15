# AM-SPL-NEG-20 - Split without x-api-key

- Run: 2026-12-15T14:08:51.905Z -> 2026-12-15T14:09:52.865Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split headers; type: Negative
- **Verdict: PASS**
- Split_NoApiKey 401
- PNRs: 9FL8I9 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split without x-api-key: 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | 949aef84-1f43-4e5e-8b7f-e2e422854a67 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222701(Booked)","PAX3":"3812408222702(Booked)"} | 583b8105-6b36-4e6e-9854-721a3a36c9bf |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7525 | f0ea5332-4ce5-4b14-bdb6-4fb83a7a9460 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2400 | d77dda67-d7b7-4b66-af8b-3dd67477ae8c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 300 | 2a6d9fc6-3527-44af-ab19-1260b8629472 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22658 | 656a5c24-19af-4f91-80e6-d63fd95ff5b7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5203 | a81efe87-f22e-427d-8d63-e78a87db8030 | 05_Retrieve_req_res.json |
| 6 | Split_NoApiKey | POST api/v2/FlightBooking/Split | 401 | 133 | 949aef84-1f43-4e5e-8b7f-e2e422854a67 | 06_Split_NoApiKey_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4528 | 583b8105-6b36-4e6e-9854-721a3a36c9bf | 07_Retrieve_After_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FL8I9 gdsPNR 9FKC8J; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222701(Booked)","PAX3":"3812408222702(Booked)"}
- cleanup 9FL8I9: Void 200 cid 0c17ab2c-0486-40ef-919d-09d35398ae24 ; after: Retrieve 409 => VOIDED/CANCELLED
