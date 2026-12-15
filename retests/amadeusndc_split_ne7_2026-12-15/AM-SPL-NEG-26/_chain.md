# AM-SPL-NEG-26 - The same passengerId under two passenger types

- Run: 2026-12-15T14:11:20.293Z -> 2026-12-15T14:12:18.162Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_SameIdTwoTypes 400
- PNRs: 9FKYEK (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | same id under ADT and CHD rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: A passenger id is listed more than once. List each passenger id once, under its own passenger type. | 3933f94c-bc42-481c-8c46-b1e428b7f3f2 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222725(Booked)","PAX3":"3812408222726(Booked)","PAX4":"3812408222727(Booked)"} | 31de2134-a591-4aa2-bcef-216f96a76461 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3869 | f4d49f56-2d15-4345-84a6-b1952f62c0e8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1143 | 153a33c2-c2fb-479d-b68f-2f48357d7d29 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 145 | c15df572-3449-44a9-820b-79fdfb43c4e3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18951 | 4f0247ca-fa69-4ff1-ba1f-4f5648af2f22 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6796 | 7a4d4eb8-93de-435d-9cd6-a767a540d0fd | 05_Retrieve_req_res.json |
| 6 | Split_SameIdTwoTypes | POST api/v2/FlightBooking/Split | 400 | 132 | 3933f94c-bc42-481c-8c46-b1e428b7f3f2 | 06_Split_SameIdTwoTypes_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4985 | 31de2134-a591-4aa2-bcef-216f96a76461 | 07_Retrieve_After_req_res.json |

## Observations

- offer 31537.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FKYEK gdsPNR 9FMAQD; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222725(Booked)","PAX3":"3812408222726(Booked)","PAX4":"3812408222727(Booked)"}
- cleanup 9FKYEK: Void 200 cid 6556d240-7bf1-40e8-ad78-352abac624f7 ; after: Retrieve 409 => VOIDED/CANCELLED
