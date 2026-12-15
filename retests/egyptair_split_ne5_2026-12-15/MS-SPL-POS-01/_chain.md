# MS-SPL-POS-01 - Split Reshop with paxIds for one of two adults

- Run: 2026-12-15T12:14:19.377Z -> 2026-12-15T12:15:27.745Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split Reshop; type: Positive
- **Verdict: FAIL**
- split Reshop HTTP 200, 16 offers priced for ADT+ADT
- PNRs: ZJESDG (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT (requested ADT) | f0ceb6b9-15a9-4b4a-8b1c-2cce1d34c1ee |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1162 | f2582a7f-4c2b-4526-91f5-c0fb977a6fb4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 884 | da4621ae-0fd4-4edb-9861-44738f73253c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 219 | 7725becf-91d2-483a-b23a-e6d1962647cc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20684 | 9cac915e-d1ef-4229-9264-19537c9ede0f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8611 | 7064cbfc-73b5-40f4-bf82-70d86e0960f2 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4523 | 341abd1c-4f8d-4613-83cd-168fcc5f0cca | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of2 | POST api/v2/Reissue/Reshop | 200 | 8019 | f0ceb6b9-15a9-4b4a-8b1c-2cce1d34c1ee | 07_Reshop_Split_1of2_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJESDG gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758679(Booked)","PAX3":"772453758680(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJESDG: Void 200 cid 9412d209-25fd-4f18-bcf5-01b6019952cb ; after: Retrieve 409 => VOIDED/CANCELLED
