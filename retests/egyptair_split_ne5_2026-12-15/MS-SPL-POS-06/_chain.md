# MS-SPL-POS-06 - End to end: one of two adults moves to a new date on a new PNR (Reshop -> Reprice -> Exchange -> Retrieve both)

- Run: 2026-12-15T12:13:16.097Z -> 2026-12-15T12:15:14.148Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split E2E; type: Positive
- **Verdict: FAIL**
- Exchange HTTP 200; parent tickets before {"PAX2":"772453758667(Booked)","PAX3":"772453758668(Booked)"} after {"PAX2":"772453758675(Booked)","PAX3":"772453758676(Booked)"}
- PNRs: ZJEXUG (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT (requested ADT) | b3be0a00-f099-4ba6-9f2b-6f596cfb92e8 |
| 2 | Reprice: quote (selectedOffer and modifyPrice) covers only the selected passengers (ADT) | FAIL | HTTP 200; selectedOffer priced for ADT+ADT; modifyPrice breakdown ADT+ADT; penalty 3000 EGP; totalPayable 3026 EGP | 0248c8cc-3c99-4e89-b590-8639ccf9ca01 |
| 3 | partial selection not exchanged (no split support: nothing may be reissued) | FAIL | HTTP 200; pnr ZJEXUG; originalPnr  | cc3e01a1-fb68-48bf-8376-68cbbe4f0877 |
| 4 | passenger NOT selected (PAX2) keeps the original ticket on the parent PNR (79689) | FAIL | before 772453758667(Booked) / after 772453758675(Booked); parent passengers ["PAX2","PAX3"] | dd21e40b-2988-46d5-a52b-854db2419c25 |
| 5 | selected passenger (PAX3) moved to a new PNR | FAIL | Exchange 200 returned pnr ZJEXUG (= parent) originalPnr ; parent tickets before {"PAX2":"772453758667(Booked)","PAX3":"772453758668(Booked)"} after {"PAX2":"772453758675(Booked)","PAX3":"772453758676(Booked)"} | cc3e01a1-fb68-48bf-8376-68cbbe4f0877 |
| 6 | repeating the same Exchange is rejected (79692) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking changed since the quote: the order items the offer replaces are no longer on it. Run the reissue reshop again and select an offer from the new response. | b3bd1a45-aec8-4054-b611-0ddb0d9ad9a9 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1292 | 00755f1e-0b78-43a8-9f76-dd160e1981ab | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 959 | 8202c6c8-6377-481e-817f-731483c2c75e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 268 | f49627df-24a5-4e06-82ac-2d73c026f91b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23399 | 915a68cb-5979-4896-ae79-82685e9679f9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9186 | 197118d3-1f9d-4fc5-a7fe-7de0109fa0af | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5183 | b2641cfc-9e08-4927-8d2b-c4cbed02918e | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of2 | POST api/v2/Reissue/Reshop | 200 | 9455 | b3be0a00-f099-4ba6-9f2b-6f596cfb92e8 | 07_Reshop_Split_1of2_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 2804 | 0248c8cc-3c99-4e89-b590-8639ccf9ca01 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 32248 | cc3e01a1-fb68-48bf-8376-68cbbe4f0877 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_ParentPNR | POST api/v2/FlightBooking/Retrieve | 200 | 8141 | dd21e40b-2988-46d5-a52b-854db2419c25 | 10_Retrieve_ParentPNR_req_res.json |
| 11 | Exchange_Repeat | POST api/v2/Reissue/Exchange | 409 | 4321 | b3bd1a45-aec8-4054-b611-0ddb0d9ad9a9 | 11_Exchange_Repeat_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJEXUG gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758667(Booked)","PAX3":"772453758668(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- Exchange amount vs Reprice: Reprice totalPayable 3026; Exchange {"totalPayableWithoutPenalty":{"amount":26,"currency":"EGP"},"taxDifference":{"amount":26,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":3000,"currency":"EGP"},"totalPayable":{"amount":3026,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":4,"cur
- cleanup ZJEXUG: Void 409 cid 158fd2ef-23db-444e-b00a-0b4c2364592e NDC-INT-SUP-A0002 | An external technical issue occurred. Please contact the supplier. | 400: Error occurred while getting response from MS supplier; after: Booked MS-772453758675(Booked), MS-772453758676(Booked) => STILL ACTIVE
