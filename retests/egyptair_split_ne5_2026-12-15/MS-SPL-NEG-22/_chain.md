# MS-SPL-NEG-22 - Reshop without paxIds and with fewer passengers than the booking is rejected

- Run: 2026-12-15T12:11:46.623Z -> 2026-12-15T12:13:02.871Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_Count1_NoPaxIds 200
- PNRs: ZJF2TJ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reshop without paxIds and fewer passengers than booked rejected with 409 (79660) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | 00f8e01a-feb5-4ac4-b36b-532b925c70af |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4313 | 57d7d6b0-c89c-41a6-a6b7-2b152e16ac82 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2973 | 60b7231d-852d-4805-8dbb-a6806656595a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 498 | 29778d41-019f-429d-9d1b-cd2f69bc497f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 28763 | 65858673-8b5c-4080-9a72-3f815ffb1018 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10699 | df35cd2f-07f3-4881-950a-29ee70eee28f | 05_Retrieve_req_res.json |
| 6 | Reshop_Count1_NoPaxIds | POST api/v2/Reissue/Reshop | 200 | 9758 | 00f8e01a-feb5-4ac4-b36b-532b925c70af | 06_Reshop_Count1_NoPaxIds_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF2TJ gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758655(Booked)","PAX3":"772453758656(Booked)"}
- cleanup ZJF2TJ: Void 200 cid 0049f1a7-bc97-437f-8e3c-d5daa99a89ac ; after: Retrieve 409 => VOIDED/CANCELLED
