# MS-SPL-POS-02 - Split quote on a three-adult booking covers only the selected passenger

- Run: 2026-12-15T12:15:27.747Z -> 2026-12-15T12:16:44.375Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split Reprice; type: Positive
- **Verdict: FAIL**
- Reshop 200 (ADT+ADT+ADT); Reprice 200
- PNRs: ZJF34O (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+ADT (requested ADT) | b18c273e-d832-4b5a-9e26-2aa33cfe162b |
| 2 | Reprice: quote (selectedOffer and modifyPrice) covers only the selected passengers (ADT) | FAIL | HTTP 200; selectedOffer priced for ADT+ADT+ADT; modifyPrice breakdown ADT+ADT+ADT; penalty 4500 EGP; totalPayable 4539 EGP | 351369d9-070e-4c44-9e35-1fcd354ed824 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1340 | 69a04ebc-0996-47c7-a425-cb0d128d8894 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 968 | 7ecf0dcf-11fa-4332-94ef-40ea8243ce96 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 219 | f55d7da9-79ca-48fd-9e79-05d8f38cd777 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25655 | 5c48582d-f8a4-4689-929f-fe16d7b05821 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7148 | 44d9174c-bd58-40f2-92b0-f80972c93574 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5518 | a4796b60-bfb7-46a4-93ab-077c0b87e798 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of3 | POST api/v2/Reissue/Reshop | 200 | 9098 | b18c273e-d832-4b5a-9e26-2aa33cfe162b | 07_Reshop_Split_1of3_req_res.json |
| 8 | Reprice_Split_1of3 | POST api/v2/Reissue/Reprice | 200 | 2930 | 351369d9-070e-4c44-9e35-1fcd354ed824 | 08_Reprice_Split_1of3_req_res.json |

## Observations

- offer 33999 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF34O gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758695(Booked)","PAX3":"772453758697(Booked)","PAX4":"772453758696(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJF34O: Void 200 cid 1760f871-bf4c-4e27-8c4b-c7424ad196fc ; after: Retrieve 409 => VOIDED/CANCELLED
