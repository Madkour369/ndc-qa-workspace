# AM-SPL-NEG-06 - Blank or empty-string passengerId is rejected

- Run: 2026-12-15T14:27:27.386Z -> 2026-12-15T14:28:15.903Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_EmptyStringId 400, Split_BlankId 400
- PNRs: 9FMJAI (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | empty-string id rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: PassengerIds must not contain blank ids. Use the passenger ids returned by Retrieve. | f9b2b8db-a1c1-4581-b2bd-1f0b44efc053 |
| 2 | blank id rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: PassengerIds must not contain blank ids. Use the passenger ids returned by Retrieve. | 904698bb-2b47-4489-b9a0-228548e56069 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222803(Booked)","PAX3":"3812408222804(Booked)"} | eef2d13e-b3d5-4ac6-af61-cfc214f3aa9a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1604 | bee4c2d2-a64b-41d5-9117-88f306953fbc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 879 | 06b1c0b8-680e-48b1-9931-f1e618e2cd82 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | 12f88cd7-c108-41f5-a052-279913e2f540 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17506 | 1a63808d-a4b2-4779-8705-75861c66a2d2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6401 | 2a7c9bc5-0e36-414b-b199-f1946c6e3045 | 05_Retrieve_req_res.json |
| 6 | Split_EmptyStringId | POST api/v2/FlightBooking/Split | 400 | 125 | f9b2b8db-a1c1-4581-b2bd-1f0b44efc053 | 06_Split_EmptyStringId_req_res.json |
| 7 | Split_BlankId | POST api/v2/FlightBooking/Split | 400 | 124 | 904698bb-2b47-4489-b9a0-228548e56069 | 07_Split_BlankId_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4475 | eef2d13e-b3d5-4ac6-af61-cfc214f3aa9a | 08_Retrieve_After_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMJAI gdsPNR 9FOFAW; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222803(Booked)","PAX3":"3812408222804(Booked)"}
- cleanup 9FMJAI: Void 200 cid 963e7696-e083-4f08-9c20-90404b048ad5 ; after: Retrieve 409 => VOIDED/CANCELLED
