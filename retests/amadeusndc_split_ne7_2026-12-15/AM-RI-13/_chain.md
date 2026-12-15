# AM-RI-13 - Reshop to a past date and to the same day

- Run: 2026-12-15T14:39:44.968Z -> 2026-12-15T14:40:31.231Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue validation; type: Negative
- **Verdict: PASS**
- 400/200
- PNRs: 9FPV6A (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | past date rejected 400 | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. Set a future departure date for every journey.; 0 offers | 6c86e1a4-93a5-43b8-86c9-82bbd022916a |
| 2 | same day: 4xx, or only flights departing later than now | PASS | HTTP 200; 23 offers; departed/too-close 0 | 94a867e4-7457-443c-a950-8013def9d880 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1322 | 8639d627-44a8-4038-9360-67ef91c7bf0d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 941 | 7ecf6223-3c0f-4d30-8a73-551b688ca108 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 384 | 41506aff-7f72-41ec-a2eb-1a02981e4734 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 16809 | 653d9e73-66a5-49bc-a50d-5e72bc96a094 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5428 | 5e452022-fda5-481a-a4a0-39dff48e1c18 | 05_Retrieve_req_res.json |
| 6 | Reshop_PastDate | POST api/v2/Reissue/Reshop | 400 | 134 | 6c86e1a4-93a5-43b8-86c9-82bbd022916a | 06_Reshop_PastDate_req_res.json |
| 7 | Reshop_SameDay | POST api/v2/Reissue/Reshop | 200 | 4862 | 94a867e4-7457-443c-a950-8013def9d880 | 07_Reshop_SameDay_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- PNR 9FPV6A gdsPNR 9FPXBJ; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222843(Booked)"}
- cleanup 9FPV6A: Void 200 cid fac43a38-57e3-434f-ad72-af719c1b6997 ; after: Retrieve 409 => VOIDED/CANCELLED
