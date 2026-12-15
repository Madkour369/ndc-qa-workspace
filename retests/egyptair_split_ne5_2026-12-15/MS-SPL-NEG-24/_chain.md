# MS-SPL-NEG-24 - An infant selected with the wrong adult is rejected

- Run: 2026-12-15T12:14:05.329Z -> 2026-12-15T12:15:15.685Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Pairing; type: Negative
- **Verdict: FAIL**
- Reshop_Infant_WrongAdult 200
- PNRs: ZJERQB (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | an infant selected with the wrong adult rejected with 409 (79677) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+INF | 967f8d7e-750e-4caa-b6fd-b763cc2a8b24 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1395 | 9e4299a2-1a3f-48a3-8430-1288024ce418 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 978 | a49e5979-0b83-401c-9ac1-ebc8579d3b88 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 224 | 2c5fd9ab-8b5a-475c-9362-7402de048952 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24552 | 7db88a29-0a2f-4638-837d-887c50227924 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9121 | 1dbf02b7-a1a6-4e32-8d9c-e974be586cf2 | 05_Retrieve_req_res.json |
| 6 | Reshop_Infant_WrongAdult | POST api/v2/Reissue/Reshop | 200 | 10921 | 967f8d7e-750e-4caa-b6fd-b763cc2a8b24 | 06_Reshop_Infant_WrongAdult_req_res.json |

## Observations

- offer 26580 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJERQB gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758673(Booked)","PAX3":"772453758672(Booked)","PAX4":"772453758674(Booked)"}
- cleanup ZJERQB: Void 200 cid 3d5694f8-23ec-4f31-94b4-ff54e031544a ; after: Retrieve 409 => VOIDED/CANCELLED
