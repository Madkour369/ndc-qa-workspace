# MS-SPL-NEG-10 - An adult who travels with an infant cannot be split without the infant

- Run: 2026-12-15T12:15:04.924Z -> 2026-12-15T12:16:12.838Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Pairing; type: Negative
- **Verdict: FAIL**
- Reshop_ParentWithoutInfant 200
- PNRs: ZJELQF (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | the infant's adult selected without the infant rejected (79676) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+INF | ab6eab49-2f93-44be-ad7b-e420044a9454 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1187 | b2e0ac01-b611-46b6-86f9-e973f675ff79 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 879 | ce8634d9-f3a4-4877-b8d3-0e3cddf73d91 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 215 | 90b1589e-8ff7-4846-b1fd-f7c74088b37b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24082 | 35773858-0a84-422f-90e1-25f7102ee19f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9585 | 919d25d7-2576-43c0-8847-f0eff0e5093f | 05_Retrieve_req_res.json |
| 6 | Reshop_ParentWithoutInfant | POST api/v2/Reissue/Reshop | 200 | 7945 | ab6eab49-2f93-44be-ad7b-e420044a9454 | 06_Reshop_ParentWithoutInfant_req_res.json |

## Observations

- offer 26580 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJELQF gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758684(Booked)","PAX3":"772453758683(Booked)","PAX4":"772453758685(Booked)"}
- cleanup ZJELQF: Void 200 cid 131d15c2-6a9c-4d7d-a76e-9eb9e60fc1cc ; after: Retrieve 409 => VOIDED/CANCELLED
