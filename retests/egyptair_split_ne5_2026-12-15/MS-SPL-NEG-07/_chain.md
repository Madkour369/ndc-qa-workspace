# MS-SPL-NEG-07 - paxId with different letter case is handled consistently

- Run: 2026-12-15T12:11:46.590Z -> 2026-12-15T12:13:07.142Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: PASS**
- 200/200
- PNRs: ZJEMEN (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | lower-case paxId handled consistently: same result as the exact id, or rejected; no 5xx (79672) | PASS | exact HTTP 200 (ADT+ADT) / lower HTTP 200 (ADT+ADT) | 16371aec-7105-467a-9bbb-11d92b3084ae |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5143 | 82a705b7-c9f1-4981-8b0e-7e74090ffe18 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1962 | b29e8f19-dcc0-4c82-a1b8-602ece0b7b6d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 695 | 3a5b2fed-4db2-4b8f-9bf0-bd8b84afeb4b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 28012 | 12e0be52-c72b-42d1-87ac-fab527221b93 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10150 | 6f22ac7f-5966-410e-9383-89be1820e637 | 05_Retrieve_req_res.json |
| 6 | Reshop_ExactCase | POST api/v2/Reissue/Reshop | 200 | 7790 | 2cc93d0a-ea32-42cb-91e7-b291cf2ffb09 | 06_Reshop_ExactCase_req_res.json |
| 7 | Reshop_LowerCase | POST api/v2/Reissue/Reshop | 200 | 7473 | 16371aec-7105-467a-9bbb-11d92b3084ae | 07_Reshop_LowerCase_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJEMEN gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758646(Booked)","PAX3":"772453758647(Booked)"}
- cleanup ZJEMEN: Void 200 cid 15ac1fe4-0ef9-466d-a76f-6a65db98ed09 ; after: Retrieve 409 => VOIDED/CANCELLED
