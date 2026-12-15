# GF-POS-07 - Cabin downgrade Business -> Economy exchange; residual handling

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-10, TC-RI-DT-BIZ-08, TC-RI-PRICING-BIZ-07, FLOW-V2-RI-PW-13; #66441 bug patterns: #78792
- **Verdict: BLOCKED**
- no Reshop offer matches the wanted fare/cabin
- PNRs: QQXBNN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 10 offers (cid 6ff87ed4-6cd4-479f-9deb-fe62cdb697cb) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/10 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 10 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-20 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/10, baggageDetailsRefId dangling 0/10, null 10/10; priceClasses 2, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 10 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1320 | 37eebe72-5164-4b66-b04c-39e8aec3b915 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5020 | 23b1dd59-054e-4029-b2c4-6e7c7e0756fc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 190 | 4d6be814-8e4f-49c8-9230-2e0c4c890754 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37967 | 26ff900b-463a-47e2-9869-c47a806ab281 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10237 | 5897777a-b8a3-4e04-b62c-cf9d0dab3730 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9177 | 875a1173-6e5a-492b-8040-efdbc91cb3df | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3489 | c0bbf3e6-35ce-4f7c-9314-41ad511219cd | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10230 | 6ff87ed4-6cd4-479f-9deb-fe62cdb697cb | 08_Reshop_req_res.json |

## Observations

- offer 3695 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QQXBNN / gdsPNR "" (Book, UAE); tickets GF-722137051685(Booked)
- cleanup QQXBNN: Void 200 cid e7fa5967-2c16-4c34-89c4-a4516b676445 ["722137051685:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
