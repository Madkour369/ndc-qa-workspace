# MS-SPL-BND-01 - 100 paxIds in one passenger entry are rejected without a server error

- Run: 2026-12-15T12:16:27.032Z -> 2026-12-15T12:17:30.117Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Boundary; type: Boundary
- **Verdict: PASS**
- Reshop_100PaxIds 400
- PNRs: ZJF7LU (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | 100 paxIds rejected (4xx) within 60 s, no 5xx | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers[0].Count: Passenger count must be between 1 and 9 in 222 ms | b10c4317-a6f2-4ee9-a3cf-6b978da4ef19 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1417 | cc67c052-6c83-4cbe-be83-1cfa13bd7e0a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 955 | 8732cb2f-0aae-43db-9c66-f274d1f43098 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 247 | 443f1609-f19f-470c-9b8d-99996c2ef080 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 29379 | fdc8414c-59a7-49ae-8402-73cc02b79107 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8744 | c44e772d-da91-4102-8257-fe3b62041651 | 05_Retrieve_req_res.json |
| 6 | Reshop_100PaxIds | POST api/v2/Reissue/Reshop | 400 | 222 | b10c4317-a6f2-4ee9-a3cf-6b978da4ef19 | 06_Reshop_100PaxIds_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF7LU gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758703(Booked)","PAX3":"772453758704(Booked)"}
- cleanup ZJF7LU: Void 200 cid 23f31923-6b85-4e7a-a3d9-6283a2754fc5 ; after: Retrieve 409 => VOIDED/CANCELLED
