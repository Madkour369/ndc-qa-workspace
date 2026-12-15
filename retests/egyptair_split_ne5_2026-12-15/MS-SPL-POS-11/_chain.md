# MS-SPL-POS-11 - paxIds = null is treated as no ids

- Run: 2026-12-15T12:21:38.370Z -> 2026-12-15T12:22:40.826Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: paxIds null; type: Positive
- **Verdict: PASS**
- HTTP 200
- PNRs: ZJHAC6 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | paxIds null: Reshop 200 priced for both adults | PASS | HTTP 200; ADT+ADT | c2e5677b-e502-40c0-9901-070a24bba789 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1300 | a451615d-9d90-4571-a458-6c2b70a8edd6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 901 | c638d5b8-d1af-43a9-a616-a07e6816d1fc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 49c04b36-73a4-4202-b250-7bdaa2ffd444 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20068 | a6376811-9907-4474-937d-895ab98107ff | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7884 | 6378cf3e-0338-4b48-8506-2be7a0bea4e1 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxIdsNull | POST api/v2/Reissue/Reshop | 200 | 7774 | c2e5677b-e502-40c0-9901-070a24bba789 | 06_Reshop_PaxIdsNull_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJHAC6 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758760(Booked)","PAX3":"772453758761(Booked)"}
- cleanup ZJHAC6: Void 200 cid c7c4a55e-50c0-496a-8e9b-041baae19522 ; after: Retrieve 409 => VOIDED/CANCELLED
