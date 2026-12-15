# AM-RI-13 - Reshop to a past date and to the same day

- Run: 2026-12-15T14:36:18.127Z -> 2026-12-15T14:37:15.365Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue validation; type: Negative
- **Verdict: FAIL**
- 200/200
- PNRs: 9FOWXA (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | past date rejected 400 | FAIL | HTTP 200; 36 offers | 36393f8f-81f4-4a6a-82d5-37be25bba468 |
| 2 | same day: 4xx, or only flights departing later than now | PASS | HTTP 200; 23 offers; departed/too-close 0 | 8c292976-32ba-4a4f-b426-fe14b1db31f2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2138 | fb45890e-e943-44fd-9f63-a81a4ddd0fcf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1072 | 45ddd985-fccd-4ba0-a8d3-a1a791e0dbcd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 131 | 30f59000-cc5f-4c79-a8c1-8ae819e2830a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20589 | 47ff16f2-b193-43d4-988a-f97dc69452b9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6775 | e2465da6-7ef8-4702-9873-060717b0653a | 05_Retrieve_req_res.json |
| 6 | Reshop_PastDate | POST api/v2/Reissue/Reshop | 200 | 5300 | 36393f8f-81f4-4a6a-82d5-37be25bba468 | 06_Reshop_PastDate_req_res.json |
| 7 | Reshop_SameDay | POST api/v2/Reissue/Reshop | 200 | 5166 | 8c292976-32ba-4a4f-b426-fe14b1db31f2 | 07_Reshop_SameDay_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOWXA gdsPNR 9FPP6T; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222835(Booked)"}
- cleanup 9FOWXA: Void 200 cid 12ffaee7-78d8-44e5-bc5c-50150a05dd1c ; after: Retrieve 409 => VOIDED/CANCELLED
