# AM-SPL-NEG-01 - Unknown passengerId is rejected and the error reveals no booking data

- Run: 2026-12-15T14:11:36.223Z -> 2026-12-15T14:12:36.207Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_UnknownId 409
- PNRs: 9FKWBT (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | unknown passengerId PAX99 rejected (4xx, no new PNR) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX99' are not on booking 9FLWR3. Use the passenger ids returned by Retrieve for this booking. | 0bd1ac4d-8e43-41ec-a29b-ddf689353d08 |
| 2 | error reveals no passenger ids of the booking | PASS | leaked none; NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX99' are not on booking 9FLWR3. Use the passenger ids returned by Retrieve for this booking. | 0bd1ac4d-8e43-41ec-a29b-ddf689353d08 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222728(Booked)","PAX3":"3812408222729(Booked)"} | 2109fde8-0b50-4f56-8bcb-0293bd057909 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2227 | d3869808-08bc-40ea-960f-fb95af43bcfa | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 738 | 857fa5a9-30e0-4311-aa18-55f7f039d7f9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 142 | 273ab631-f183-49be-a7f7-9348c754e907 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23604 | 747c178e-a79e-4d9a-8674-47926e1c070a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5923 | cf2fa73a-133c-4197-b894-0c2fca660c96 | 05_Retrieve_req_res.json |
| 6 | Split_UnknownId | POST api/v2/FlightBooking/Split | 409 | 3266 | 0bd1ac4d-8e43-41ec-a29b-ddf689353d08 | 06_Split_UnknownId_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5891 | 2109fde8-0b50-4f56-8bcb-0293bd057909 | 07_Retrieve_After_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FKWBT gdsPNR 9FLWR3; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222728(Booked)","PAX3":"3812408222729(Booked)"}
- cleanup 9FKWBT: Void 200 cid af53a398-a7ac-44f4-b18b-04d742172e1a ; after: Retrieve 409 => VOIDED/CANCELLED
