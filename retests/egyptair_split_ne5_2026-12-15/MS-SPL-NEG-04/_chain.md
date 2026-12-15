# MS-SPL-NEG-04 - count does not match the number of paxIds

- Run: 2026-12-15T12:17:45.092Z -> 2026-12-15T12:18:59.049Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_Count2_OneId 200, Reshop_Count1_TwoIds 200
- PNRs: ZJGVOV (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | count 2 with one paxId rejected | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | c7ac0262-b50a-4faf-81e6-54a2934a0983 |
| 2 | count smaller than the number of paxIds rejected (79662) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | db4af14a-35cd-4328-9d56-d48bef961ebd |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1124 | e29a39aa-f554-4a98-adef-f5dc3321ef0a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 861 | 20e701d9-9126-44a2-9f88-17408ddf5967 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | ffa30397-d8ca-4a8b-a25a-85279b4ef4c9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24425 | 2b77590e-b4ef-4090-a264-409f789b0d8f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7452 | d061337a-fab6-423c-887d-987d96c37b4d | 05_Retrieve_req_res.json |
| 6 | Reshop_Count2_OneId | POST api/v2/Reissue/Reshop | 200 | 8349 | c7ac0262-b50a-4faf-81e6-54a2934a0983 | 06_Reshop_Count2_OneId_req_res.json |
| 7 | Reshop_Count1_TwoIds | POST api/v2/Reissue/Reshop | 200 | 10667 | db4af14a-35cd-4328-9d56-d48bef961ebd | 07_Reshop_Count1_TwoIds_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGVOV gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758725(Booked)","PAX3":"772453758726(Booked)"}
- cleanup ZJGVOV: Void 200 cid 78c6d493-c9c8-497a-b7d8-cd18e5f036cc ; after: Retrieve 409 => VOIDED/CANCELLED
