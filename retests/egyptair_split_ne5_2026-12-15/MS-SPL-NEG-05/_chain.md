# MS-SPL-NEG-05 - passengerTypeCode does not match the type of the paxId

- Run: 2026-12-15T12:18:59.054Z -> 2026-12-15T12:20:06.249Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_CHD_with_ADT_Id 200
- PNRs: ZJGBAA (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | a paxId under the wrong passenger type rejected (79664) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+CHD | 62ef72b8-3f32-4436-a387-c7da94a7e5f7 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1304 | 0b35065d-c023-4acc-ae99-f5fdb527b7f1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 919 | ecf4b327-b525-47f7-823d-d89e69ec8500 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | a3bb2f39-5cea-4e8d-80f9-484f21421b2d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22973 | 844f9b68-27ab-49e8-850c-c1c3c5f92025 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9034 | d82c8bae-b6bd-4352-9789-76fae9f73058 | 05_Retrieve_req_res.json |
| 6 | Reshop_CHD_with_ADT_Id | POST api/v2/Reissue/Reshop | 200 | 8873 | 62ef72b8-3f32-4436-a387-c7da94a7e5f7 | 06_Reshop_CHD_with_ADT_Id_req_res.json |

## Observations

- offer 33490 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGBAA gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758739(Booked)","PAX3":"772453758740(Booked)","PAX4":"772453758741(Booked)"}
- cleanup ZJGBAA: Void 200 cid 9e8069c0-cad7-4182-b26c-c9294d3acc03 ; after: Retrieve 409 => VOIDED/CANCELLED
