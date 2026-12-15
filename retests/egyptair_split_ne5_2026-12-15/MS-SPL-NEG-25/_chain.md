# MS-SPL-NEG-25 - The same paxId listed under two passenger types is rejected

- Run: 2026-12-15T12:15:15.686Z -> 2026-12-15T12:16:27.030Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_SameIdTwoTypes 200
- PNRs: ZJER28 (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | the same paxId under two passenger types rejected (79667) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+CHD | 937e6f6d-4b04-44b9-9366-97589ca883f9 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1498 | 8206dedf-b8a4-4f6d-8f09-35f9ff725265 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 969 | 1f74f229-c5a7-4674-a5d6-59e8081079c1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | aa09ba24-87e2-4cc8-bc12-730e87ec30a9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24107 | 41d471d1-109a-476d-9185-62869d7fa393 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8801 | c096ea48-72fd-4809-972d-ea10953effdb | 05_Retrieve_req_res.json |
| 6 | Reshop_SameIdTwoTypes | POST api/v2/Reissue/Reshop | 200 | 11022 | 937e6f6d-4b04-44b9-9366-97589ca883f9 | 06_Reshop_SameIdTwoTypes_req_res.json |

## Observations

- offer 33490 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJER28 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758690(Booked)","PAX3":"772453758691(Booked)","PAX4":"772453758692(Booked)"}
- cleanup ZJER28: Void 409 cid d9646281-f90b-4f0d-b988-652717618a98 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | undefined: ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS; after: Booked MS-772453758690(Booked) => STILL ACTIVE
