# GF-POS-06 - Cabin upgrade Economy -> Business (Falcon Gold) exchange; positive fare difference

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-09, TC-RI-DT-BIZ-04, TC-RI-PRICING-BIZ-06, FLOW-V2-RI-PW-09; #66441 bug patterns: #69241, #78792
- **Verdict: FAIL**
- upgrade HTTP 200
- PNRs: RVFUZT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid ba4b4cad-8bb0-4b7f-8178-9add9dfc7314) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency SAR (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all SAR |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | all on DXB-BAH 2027-01-21 |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 14c29dd1-738d-4e73-9e70-1d44e29acb1f |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-21T07:45 / reprice 501@2027-01-21T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 2827 / reprice 2827 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 2d3aab76-6716-4962-9f3f-76426c2a08f4; tickets GF-722137054040(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137053879 / exchange 722137054040 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-15T00:00:00, ticketingDate 2026-12-15T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 3069 + tax 724 = 3793 SAR |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | PASS | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137054040","carrierCode":"GF"}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-21T07:45 / exchange 501@2027-01-21T07:45 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 2827 / exchange 2827 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency SAR (#68543) | PASS | currencies SAR |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | FAIL | 1/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137053879(Booked) / after GF-722137054040(Booked) / exchange 722137054040 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-14T07:45:00 / after 2027-01-21T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 3793 SAR (before 966 SAR) |
| 32 | Reshop | Business Rule | upgrade has a positive fare difference (TC-RI-PRICING-BIZ-06) | PASS | original base 594; Business offer baseDifference 2475, taxDifference 352, penalty 0, totalPayable 2827; priceDetails 2827 SAR |
| 33 | Retrieve (post-exchange) | Integration | cabin is Business after the upgrade (TC-RI-SEARCH-POS-09) | PASS | cabin BUSINESS rbd I |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1233 | 77641ffc-c41a-4ff9-9a31-0fef35b24332 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5298 | abdc7968-3110-4e2a-8c5e-29da846056d9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 268 | f8d66a95-042e-4671-972a-992914aa3bbb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41684 | ce1b7edb-efe3-403b-bb37-c15b7d585848 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11819 | e5421df4-e728-46a3-9bf1-a64576faf976 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11289 | ec0d10fe-8122-4e04-92e0-2aa5483ca759 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3766 | 75326e50-42ad-4b3f-9202-39ea7c342724 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12651 | ba4b4cad-8bb0-4b7f-8178-9add9dfc7314 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8186 | 14c29dd1-738d-4e73-9e70-1d44e29acb1f | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 35159 | 2d3aab76-6716-4962-9f3f-76426c2a08f4 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9858 | a33a9ce5-39d7-4298-90b8-bddc0fb4a162 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RVFUZT / gdsPNR "" (Book, KSA); tickets GF-722137053879(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-21T07:45:00 BUSINESS I FALCON GOLD SMART; priceDetails 2827 SAR (base 2475, tax 352); modifyPrice base 2475, tax 352, penalty 0, payable 2827
- cleanup RVFUZT: first Void 409 (cid 9a8e2fec-0440-423a-9b63-f94b749f28ca), retry after 20 s 409 (cid e157a31a-454f-4456-ad98-5f91a3a1e825)
- cleanup RVFUZT: Void 409 cid e157a31a-454f-4456-ad98-5f91a3a1e825 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
