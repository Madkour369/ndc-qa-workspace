# MS-SPL-NEG-16 - A split on a voided booking is rejected

- Run: 2026-12-15T12:14:12.826Z -> 2026-12-15T12:15:12.640Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Blocked state; type: Negative
- **Verdict: FAIL**
- HTTP 409 NDC-INT-BYP-A0003 | Reservation is already cancelled. | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: ZJEVXQ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | split Reshop on a voided booking rejected (4xx, no offers) | FAIL | HTTP 409 NDC-INT-BYP-A0003 / Reservation is already cancelled. / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; 0 offers; raw supplier payload in body | c6a33bae-3bdd-48b4-b3d4-37dac085424d |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1451 | e4373ed7-350c-4a01-8603-c906ad6a920e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 866 | 4711e135-1e93-4e08-950d-a77ca1f07e54 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | da93c820-97dc-4873-81b3-f839a75b399c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21857 | e9bce3a4-682b-4627-9b77-83f9da069315 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9196 | a2be17b5-fb8a-40cc-a78a-326a8d8c04fa | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8104 | 207f40c7-3b4c-457f-acea-3a097cd3338d | 06_Retrieve_BeforeVoid_req_res.json |
| 7 | Void | POST api/v2/FlightBooking/Void | 200 | 9178 | 991e527f-7b47-4166-bff6-3d09a17256dd | 07_Void_req_res.json |
| 8 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 4967 | 16fe8479-fed8-43a1-9aba-db2ab28b865e | 08_Retrieve_AfterVoid_req_res.json |
| 9 | Reshop_Split_AfterVoid | POST api/v2/Reissue/Reshop | 409 | 3943 | c6a33bae-3bdd-48b4-b3d4-37dac085424d | 09_Reshop_Split_AfterVoid_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJEVXQ gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758677(Booked)","PAX3":"772453758678(Booked)"}
