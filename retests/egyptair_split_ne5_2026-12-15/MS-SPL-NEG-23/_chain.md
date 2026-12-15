# MS-SPL-NEG-23 - A paxIds value that is not an array is rejected with 400

- Run: 2026-12-15T12:13:02.872Z -> 2026-12-15T12:14:05.326Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_PaxIdsNotArray 200
- PNRs: ZJFCE3 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | paxIds as a string (not an array) rejected 400 (79670) | FAIL | HTTP 200; 16 offers | 644df5d7-c9a6-4c7e-a4a0-8ec643733288 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1287 | d86d8c46-5ef1-45d5-83fc-52cd97696b85 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 878 | 0ee50139-8c0c-42a2-8809-32f746e39a7d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 1e4b8728-d56e-410c-b47c-5510d258026a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22523 | 28d0328f-0dd4-4fcc-8a25-f4b89c656026 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8792 | 8934604a-bad7-4df9-851d-57d4217b1902 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxIdsNotArray | POST api/v2/Reissue/Reshop | 200 | 7629 | 644df5d7-c9a6-4c7e-a4a0-8ec643733288 | 06_Reshop_PaxIdsNotArray_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFCE3 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758660(Booked)","PAX3":"772453758662(Booked)"}
- cleanup ZJFCE3: Void 200 cid b50cc2e1-ca20-40a9-98a8-c098f8d3ac05 ; after: Retrieve 409 => VOIDED/CANCELLED
