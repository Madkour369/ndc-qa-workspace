# GF-POS-08 - Destination change BAH-DXB -> BAH-AUH exchange; taxes recalculated

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-05, TC-RI-PRICING-BIZ-08, FLOW-V2-RI-PW-05; #66441 bug patterns: #68613, #68621
- **Verdict: FAIL**
- destination change HTTP 200
- PNRs: QNMQSP (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 15 offers (cid 280598e3-50cb-43da-b664-b99a0788b1c5) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/15 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 15 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on BAH-AUH 2027-01-20 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/15, baggageDetailsRefId dangling 0/15, null 15/15; priceClasses 3, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 15 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0; ECONOMY FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid b5d55987-370e-4563-94ca-6524d7f4ac52 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 540@2027-01-20T01:35 / reprice 540@2027-01-20T01:35 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 2750 / reprice 2750 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 08138c1f-05e0-4d30-be0f-aa70977407c4; tickets null-722137051866(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137051770 / exchange 722137051866 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 2680 + tax 1085 = 3765 AED |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "540" / exchange "0540" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137051866","carrierCode":null}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 540@2027-01-20T01:35 / exchange 540@2027-01-20T01:35 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 2750 / exchange 2750 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | FAIL | 1/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want BAH-AUH 2027-01-20; have BAH-AUH 2027-01-20 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137051770(Booked) / after GF-722137051866(Booked) / exchange 722137051866 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T01:10:00 / after 2027-01-20T01:35:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 3765 AED (before 1015 AED) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1552 | 47948841-da27-41fa-8e2f-1fa510513e5c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5150 | f3684fd6-44f1-402a-8252-487420bbde63 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | d6ea39ef-c688-4af9-82d0-566f76b4d934 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38809 | b4ce7b52-9c63-4667-a329-3fbe4ead8af8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9117 | cb8d7a33-28f7-48af-8b0d-53621066dec5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 14516 | 88d8827f-0a13-47bd-8f66-f829b07d3170 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 6542 | c47ee964-bfc7-424d-b509-1e7446966657 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 14885 | 280598e3-50cb-43da-b664-b99a0788b1c5 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10056 | b5d55987-370e-4563-94ca-6524d7f4ac52 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 68019 | 08138c1f-05e0-4d30-be0f-aa70977407c4 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 17394 | 003a6d37-7ca1-44a1-9c4c-a8e047c1a808 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR QNMQSP / gdsPNR "" (Book, UAE); tickets GF-722137051770(Booked)
- chosen Reshop offer GF540 BAH-AUH 2027-01-20T01:35:00 BUSINESS I FALCON GOLD SMART; priceDetails 2750 AED (base 2750, tax 0); modifyPrice base 2750, tax 0, penalty 0, payable 2750
- destination change taxes: original ["BH:120","HM:10","YQ:220","ZR:5"]; offer taxDifference 0, offer taxes []
- cleanup QNMQSP: first Void 409 (cid 80b554d1-c73d-4d1b-a12d-006824425b48), retry after 20 s 409 (cid ebc55f26-7e15-46f1-8277-8a6def7afc51)
- cleanup QNMQSP: Void 409 cid ebc55f26-7e15-46f1-8277-8a6def7afc51 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
