# MS-SPL-POS-05 - A child split together with one adult leaves the other adult on the parent PNR

- Run: 2026-12-15T12:11:46.554Z -> 2026-12-15T12:13:16.094Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split Reshop; type: Positive
- **Verdict: FAIL**
- Reshop 200 (ADT+ADT+CHD); Reprice 200
- PNRs: ZJETPU (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+CHD (requested ADT+CHD) | 1b316c92-a3a6-4678-a293-251a5b3a18f8 |
| 2 | Reprice: quote (selectedOffer and modifyPrice) covers only the selected passengers (ADT+CHD) | FAIL | HTTP 200; selectedOffer priced for ADT+ADT+CHD; modifyPrice breakdown ADT+ADT+CHD; penalty 4500 EGP; totalPayable 4539 EGP | ceae956f-39be-4aed-992e-ec954ded4fc2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6167 | a9382716-8585-45c4-b15c-86fd79af5c7a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1380 | 05c3cf4f-39c3-407e-8bbd-8ea035c6beb1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 797 | acfd1d9c-b881-4ff9-bb2a-08d7d69fd520 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 27382 | ba9aae15-676b-464e-8b0d-b2fcbe8227af | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12112 | b701cc75-60dd-4550-8258-2ac9f3d7c190 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 6360 | 5f30060f-0748-4f86-8365-319f26d92a9b | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_AdultWithChild | POST api/v2/Reissue/Reshop | 200 | 8705 | 1b316c92-a3a6-4678-a293-251a5b3a18f8 | 07_Reshop_Split_AdultWithChild_req_res.json |
| 8 | Reprice_Split_AdultWithChild | POST api/v2/Reissue/Reprice | 200 | 3703 | ceae956f-39be-4aed-992e-ec954ded4fc2 | 08_Reprice_Split_AdultWithChild_req_res.json |

## Observations

- offer 33490 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJETPU gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758652(Booked)","PAX3":"772453758653(Booked)","PAX4":"772453758654(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJETPU: Void 200 cid 2fb5cd36-fd06-409b-a42f-b1ad0b51b159 ; after: Retrieve 409 => VOIDED/CANCELLED
