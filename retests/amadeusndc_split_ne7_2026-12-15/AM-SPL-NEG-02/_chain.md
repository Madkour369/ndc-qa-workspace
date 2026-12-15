# AM-SPL-NEG-02 - Empty passengerIds array is rejected

- Run: 2026-12-15T14:20:50.582Z -> 2026-12-15T14:21:39.559Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_EmptyIds 400
- PNRs: 9FMN5I (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | passengerIds [] rejected 400 | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PassengerIds must list the passengers of type ADT to move. Use the passenger ids returned by Retrieve. | 3ed6655b-dad3-4cc0-ae96-26f7522d58bc |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222776(Booked)","PAX3":"3812408222777(Booked)"} | 4b2588e1-894d-47ad-9bac-f1e81fde100b |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1691 | f0997645-6e15-4a87-951c-ab8e6efd09cb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 859 | 10535f7b-959b-4675-83f5-9f7fe9b0947d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 181 | c7ff3038-fd64-4424-b2ee-0e4c65e3cad7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17697 | 3da19bde-ac0d-4d16-80dd-96cabfff83bd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5255 | bc75d654-d43c-4575-8f12-6c780e046933 | 05_Retrieve_req_res.json |
| 6 | Split_EmptyIds | POST api/v2/FlightBooking/Split | 400 | 119 | 3ed6655b-dad3-4cc0-ae96-26f7522d58bc | 06_Split_EmptyIds_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4264 | 4b2588e1-894d-47ad-9bac-f1e81fde100b | 07_Retrieve_After_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FMN5I gdsPNR 9FLFA4; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222776(Booked)","PAX3":"3812408222777(Booked)"}
- cleanup 9FMN5I: Void 200 cid a5dd0e32-19b5-46d0-a672-63ade405850c ; after: Retrieve 409 => VOIDED/CANCELLED
