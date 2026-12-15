# MS-SPL-CAP-04 - Held (unticketed) booking: not changeable and a split Reshop is rejected; CancelAfterHold cleans up

- Run: 2026-12-15T12:13:52.123Z -> 2026-12-15T12:14:19.375Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Capability; type: Negative
- **Verdict: PASS**
- Eligibility HTTP 200; split 409; cancel 200
- PNRs: ZJE666 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | held booking: Eligibility isChangeable = false (or rejected) | PASS | HTTP 200 {"isChangeable":false} | b5a897b1-d039-44d6-a058-20187ab22326 |
| 2 | split Reshop on a held booking rejected (4xx, no offers) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead.; 0 offers | 60ff79bf-7afb-4bef-b5ab-7c66432292d3 |
| 3 | CancelAfterHold 200 | PASS | HTTP 200 | 8b606771-5e4e-49e8-8e00-f3c59c512514 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1397 | ea3432fd-01ec-4538-815f-1fcc05c26522 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 900 | 3a6a5aee-93a5-4869-8f26-db8303ac9fbe | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 172 | 12a319d1-9909-443d-bb8b-f72c09c82e9b | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 8511 | b2c17510-14e9-4c56-b676-21de1b131802 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3596 | 38ad7822-e077-4ff7-91ad-fa5210cb55b5 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3442 | b5a897b1-d039-44d6-a058-20187ab22326 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_OnHold | POST api/v2/Reissue/Reshop | 409 | 3460 | 60ff79bf-7afb-4bef-b5ab-7c66432292d3 | 07_Reshop_Split_OnHold_req_res.json |
| 8 | CancelAfterHold | POST api/v2/FlightBooking/CancelAfterHold | 200 | 2843 | 8b606771-5e4e-49e8-8e00-f3c59c512514 | 08_CancelAfterHold_req_res.json |
| 9 | Retrieve_AfterCancel | POST api/v2/FlightBooking/Retrieve | 409 | 2891 | 09d6c65b-2740-490c-bc72-68a356ae186e | 09_Retrieve_AfterCancel_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJE666 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability None; tickets {}
- Retrieve after CancelAfterHold: HTTP 409 NDC-INT-BYP-A0003 | Reservation is already cancelled. | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 
