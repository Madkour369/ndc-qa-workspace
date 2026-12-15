# MS-SPL-NEG-01 - Unknown paxId is rejected and the error reveals no booking data

- Run: 2026-12-15T12:14:22.725Z -> 2026-12-15T12:15:26.850Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_UnknownPaxId 200
- PNRs: ZJFGYG (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | unknown paxId PAX99 rejected (4xx, no offers) (79663) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | e2157b55-7f26-4246-9a32-2154183cc49a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1073 | 95c52710-dd4b-4ec9-8764-6c1d5a54d565 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 942 | b443144a-a6b3-4a7a-a502-67cb5cc0efcb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 218 | 0a753d4c-74d4-434e-a909-2a040df01707 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21411 | 458a31e0-ab19-4c3e-aa1f-a52d4b1b1f23 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8489 | 8c587351-cb06-4d5b-b7ef-92cfd23f33a7 | 05_Retrieve_req_res.json |
| 6 | Reshop_UnknownPaxId | POST api/v2/Reissue/Reshop | 200 | 7319 | e2157b55-7f26-4246-9a32-2154183cc49a | 06_Reshop_UnknownPaxId_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFGYG gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758681(Booked)","PAX3":"772453758682(Booked)"}
- cleanup ZJFGYG: Void 409 cid 58d3ebb9-f5c2-4959-8f5a-f6d01bbd1c6d NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | undefined: ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS; after: Booked MS-772453758682(Booked) => STILL ACTIVE
