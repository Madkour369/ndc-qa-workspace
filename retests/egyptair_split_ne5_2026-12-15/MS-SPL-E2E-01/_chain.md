# MS-SPL-E2E-01 - Void of a multi-passenger booking after a split Reshop/Reprice (no Exchange) voids every ticket

- Run: 2026-12-15T12:19:34.952Z -> 2026-12-15T12:20:57.855Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Cleanup; type: End-to-end
- **Verdict: FAIL**
- Void 200; Retrieve after 409
- PNRs: ZJGQ35 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | voidCapability FullVoidOnlyAllowed before the Void | PASS | voidCapability FullVoidOnlyAllowed | 5e2ecd1c-051a-4779-a379-ce2d84de3b5f |
| 2 | Void 200 for every ticket of the 4-passenger booking | PASS | HTTP 200; voidTickets 4 | 8a7c93d4-f856-4cf5-812c-3965a4b6880c |
| 3 | after Void: tickets Voided (200) or a clear cancelled status | FAIL | HTTP 409 NDC-INT-BYP-A0003 / Reservation is already cancelled. / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; raw supplier payload in body | 134bff73-b649-4354-b5f8-2d681a313c25 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1325 | 8fa5c1ac-a05b-4cf0-af75-8e6e2af2253d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 902 | 0a6a1c9b-da45-485a-8d21-a9d3430afd38 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | e09ba765-6383-460b-b91a-8f662fe311de | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 29151 | 7b54b4de-28c6-4a36-84f1-93c968be54a7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8490 | 916a101f-d95b-4b05-91e3-864e289a6e7b | 05_Retrieve_req_res.json |
| 6 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 9987 | 0ecab1d2-cf69-476c-ac45-c1b46c3db07b | 06_Reshop_Split_req_res.json |
| 7 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 3325 | d301310f-8939-4b50-b544-8a31a495cdab | 07_Reprice_Split_req_res.json |
| 8 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9781 | 5e2ecd1c-051a-4779-a379-ce2d84de3b5f | 08_Retrieve_BeforeVoid_req_res.json |
| 9 | Void | POST api/v2/FlightBooking/Void | 200 | 15551 | 8a7c93d4-f856-4cf5-812c-3965a4b6880c | 09_Void_req_res.json |
| 10 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 4070 | 134bff73-b649-4354-b5f8-2d681a313c25 | 10_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 37404 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGQ35 gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758747(Booked)","PAX3":"772453758746(Booked)","PAX4":"772453758748(Booked)","PAX5":"772453758749(Booked)"}
