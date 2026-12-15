# MS-SPL-POS-08 - Split penalty and tax: the split quote charges only the selected passenger

- Run: 2026-12-15T12:16:31.089Z -> 2026-12-15T12:18:08.254Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split pricing; type: Positive
- **Verdict: FAIL**
- whole penalty 3000 EGP; split Reshop 200
- PNRs: ZJF4NG (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT (requested ADT) | c430d795-c5a6-4bce-91cf-f63d80ff5ab7 |
| 2 | split penalty = whole-booking penalty / 2 (one of two adults) | FAIL | split penalty 3000 EGP vs whole 3000 EGP | 13e83a29-7f4c-407c-815c-7c4b96c37386 |
| 3 | split tax/base differences cover one passenger (= whole / 2) | FAIL | split tax 26 EGP base 0 EGP vs whole tax 26 EGP base 0 EGP | 13e83a29-7f4c-407c-815c-7c4b96c37386 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1122 | a256a32f-c8e8-412a-90d1-25970ab47a8f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 889 | edd1e41d-122f-4826-b4ac-497ad5d66e3b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 255 | 57145619-8a21-4ae8-bc99-5547618ef872 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 31450 | 834f9ec4-0e4b-42de-b8ec-8929389caca5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7728 | 6b867222-f800-43a8-b96b-c8ed8fa07219 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5090 | 533a0bb4-e1ee-4128-a1b8-2348f57d36a8 | 06_Eligibility_req_res.json |
| 7 | Reshop_WholeBooking | POST api/v2/Reissue/Reshop | 200 | 8312 | 3570bff8-fae8-4e4e-9142-e6452356c7a6 | 07_Reshop_WholeBooking_req_res.json |
| 8 | Reprice_WholeBooking | POST api/v2/Reissue/Reprice | 200 | 2977 | 66e00dc3-43ab-4b83-8c63-40f6333f146a | 08_Reprice_WholeBooking_req_res.json |
| 9 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 8289 | c430d795-c5a6-4bce-91cf-f63d80ff5ab7 | 09_Reshop_Split_req_res.json |
| 10 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 3369 | 13e83a29-7f4c-407c-815c-7c4b96c37386 | 10_Reprice_Split_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF4NG gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758707(Booked)","PAX3":"772453758708(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- whole booking: penalty 3000 EGP, taxDifference 26 EGP, baseDifference 0 EGP, totalPayable 3026 EGP
- cleanup ZJF4NG: Void 200 cid cc534033-bc16-4642-a109-91cbb20c7823 ; after: Retrieve 409 => VOIDED/CANCELLED
