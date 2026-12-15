# MS-SPL-NEG-11 - A child cannot be split alone (unaccompanied)

- Run: 2026-12-15T12:16:12.839Z -> 2026-12-15T12:17:25.808Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Pairing; type: Negative
- **Verdict: FAIL**
- Reshop_ChildOnly 200
- PNRs: ZJF297 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | a child selected alone rejected (79679) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+CHD | ca66f0e2-b280-45cc-8165-d3af25a7daa6 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1376 | 51f84d22-353b-4f8f-aa7c-46e802f0474e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 911 | c87c7d33-88ef-4dea-9026-a73ed88005d6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 272 | c8faf07f-9388-4529-a1d7-f6fd5f3109dd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 26964 | d7122517-814d-4ffa-be59-68bc6151be95 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8496 | b966d00a-18c0-4aac-a136-2c84fc360050 | 05_Retrieve_req_res.json |
| 6 | Reshop_ChildOnly | POST api/v2/Reissue/Reshop | 200 | 8879 | ca66f0e2-b280-45cc-8165-d3af25a7daa6 | 06_Reshop_ChildOnly_req_res.json |

## Observations

- offer 33490 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF297 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758700(Booked)","PAX3":"772453758701(Booked)","PAX4":"772453758702(Booked)"}
- cleanup ZJF297: Void 200 cid 6f7a5ab7-3c91-4c76-85ba-be21a57a91ee ; after: Retrieve 409 => VOIDED/CANCELLED
