# MS-SPL-POS-03 - Split two of three adults

- Run: 2026-12-15T12:16:44.377Z -> 2026-12-15T12:18:09.780Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split Reshop; type: Positive
- **Verdict: FAIL**
- Reshop 200 (ADT+ADT+ADT); Reprice 200
- PNRs: ZJFSZC (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+ADT (requested ADT+ADT) | d3e478e1-8b17-400b-ac90-168fd38bec7b |
| 2 | Reprice: quote (selectedOffer and modifyPrice) covers only the selected passengers (ADT+ADT) | FAIL | HTTP 200; selectedOffer priced for ADT+ADT+ADT; modifyPrice breakdown ADT+ADT+ADT; penalty 4500 EGP; totalPayable 4539 EGP | 06c84223-d16d-4298-8d63-114a1d21e8e8 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1359 | 7c17f26e-ecec-4a1a-8523-2f31df68f081 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 908 | c2701452-d6d6-4731-952f-6658ec3f8ef6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 317 | d7d83e28-f75e-479a-a654-108a1544d58e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23783 | f4e7eced-def4-4435-a2b4-012d8ab53bc1 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8875 | 2e78ae6b-9195-4485-88bf-659723cf2bac | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5003 | 6d20e47a-e8a8-4399-aec5-872e35bc850d | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_2of3 | POST api/v2/Reissue/Reshop | 200 | 9238 | d3e478e1-8b17-400b-ac90-168fd38bec7b | 07_Reshop_Split_2of3_req_res.json |
| 8 | Reprice_Split_2of3 | POST api/v2/Reissue/Reprice | 200 | 2936 | 06c84223-d16d-4298-8d63-114a1d21e8e8 | 08_Reprice_Split_2of3_req_res.json |

## Observations

- offer 33999 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFSZC gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758709(Booked)","PAX3":"772453758711(Booked)","PAX4":"772453758710(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJFSZC: Void 200 cid 0a9fa0f8-bfa9-4a7f-8738-dcef37dfa5fb ; after: Retrieve 409 => VOIDED/CANCELLED
