# MS-SPL-NEG-17 - A split Reshop under another credentialsSelector is rejected

- Run: 2026-12-15T12:15:12.644Z -> 2026-12-15T12:16:14.725Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Selector; type: Negative
- **Verdict: FAIL**
- Reshop_Split_SelectorUAE 200
- PNRs: ZJFE9O (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | split Reshop on an EGY booking under credentialsSelector UAE rejected (79705) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | 990d97b8-316c-4591-acfc-fe7004967e81 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1217 | b1bf391a-4fab-45c7-adb3-5caf9fba69ce | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1010 | 792b6ff5-9a1d-4a6c-9763-6a7a64487a82 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 180 | 9b5efdb1-3183-4891-b2e4-bc449c39e564 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20438 | 14012781-3edf-4c78-85c0-5ca2478c9ab9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7755 | a691369b-bc4d-470b-9c57-d4cd3ef6b4d2 | 05_Retrieve_req_res.json |
| 6 | Reshop_Split_SelectorUAE | POST api/v2/Reissue/Reshop | 200 | 8832 | 990d97b8-316c-4591-acfc-fe7004967e81 | 06_Reshop_Split_SelectorUAE_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFE9O gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758686(Booked)","PAX3":"772453758687(Booked)"}
- cleanup ZJFE9O: Void 200 cid 8457d3c5-29f9-4110-9b6b-c3bd05c98ccc ; after: Retrieve 409 => VOIDED/CANCELLED
