# MS-SPL-POS-04 - An adult and the infant who travels with them are split together

- Run: 2026-12-15T12:18:09.784Z -> 2026-12-15T12:19:31.725Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split Reshop; type: Positive
- **Verdict: FAIL**
- Reshop 200 (ADT+ADT+INF); Reprice 200
- PNRs: ZJFHX9 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+INF (requested ADT+INF) | ea3465c6-ab4f-4fd7-a5af-0edb277dd898 |
| 2 | Reprice: quote (selectedOffer and modifyPrice) covers only the selected passengers (ADT+INF) | FAIL | HTTP 200; selectedOffer priced for ADT+ADT+INF; modifyPrice breakdown ADT+ADT+INF; penalty 3000 EGP; totalPayable 3039 EGP | 41b173cf-b3a9-4379-8983-c3e03bcfd0dd |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1543 | 3afc269a-16e5-461f-b4c3-00468f9826cd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 947 | 12e62407-a1e4-4d5b-9ce2-5ad636589881 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 224 | cb2e99ec-d28b-4c61-a322-0443950cc039 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25732 | c6c38cc6-1057-4507-80d4-29c781e56214 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10946 | 0aeeb08b-0d62-4ce0-9c25-cfad10ca43b1 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4747 | b678bacb-48ea-40a0-9223-e095b7de4c97 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_AdultWithInfant | POST api/v2/Reissue/Reshop | 200 | 8649 | ea3465c6-ab4f-4fd7-a5af-0edb277dd898 | 07_Reshop_Split_AdultWithInfant_req_res.json |
| 8 | Reprice_Split_AdultWithInfant | POST api/v2/Reissue/Reprice | 200 | 3175 | 41b173cf-b3a9-4379-8983-c3e03bcfd0dd | 08_Reprice_Split_AdultWithInfant_req_res.json |

## Observations

- offer 26580 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFHX9 gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758735(Booked)","PAX3":"772453758734(Booked)","PAX4":"772453758736(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJFHX9: Void 200 cid 63bd33de-e4b9-443b-b519-dda1d56e13a0 ; after: Retrieve 409 => VOIDED/CANCELLED
