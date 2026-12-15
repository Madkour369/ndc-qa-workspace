# GF-POS-06 - Cabin upgrade Economy -> Business (Falcon Gold) exchange; positive fare difference

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-09, TC-RI-DT-BIZ-04, TC-RI-PRICING-BIZ-06, FLOW-V2-RI-PW-09; #66441 bug patterns: #69241, #78792
- **Verdict: FAIL**
- upgrade HTTP 200
- PNRs: PIURRY (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 9168172f-04aa-49a3-af8c-9dc07b82fb72) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | all on DXB-BAH 2027-01-21 |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 6474f40b-456f-48d6-a36f-28edc6a5f3b0 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-21T07:45 / reprice 501@2027-01-21T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 2775 / reprice 2775 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid f0136e54-e33c-49c4-a8fa-aea862c8eaa2; tickets GF-722137053491(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137053486 / exchange 722137053491 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-15T00:00:00, ticketingDate 2026-12-15T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 2990 + tax 705 = 3695 AED |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | PASS | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137053491","carrierCode":"GF"}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-21T07:45 / exchange 501@2027-01-21T07:45 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 2775 / exchange 2775 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | FAIL | 1/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137053486(Booked) / after GF-722137053491(Booked) / exchange 722137053491 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-14T07:45:00 / after 2027-01-21T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 3695 AED (before 920 AED) |
| 32 | Reshop | Business Rule | upgrade has a positive fare difference (TC-RI-PRICING-BIZ-06) | PASS | original base 560; Business offer baseDifference 2430, taxDifference 345, penalty 0, totalPayable 2775; priceDetails 2775 AED |
| 33 | Retrieve (post-exchange) | Integration | cabin is Business after the upgrade (TC-RI-SEARCH-POS-09) | PASS | cabin BUSINESS rbd I |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1317 | 0ff11a9f-1b06-4c6a-8c9d-72a35cbcb825 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5183 | 6ebab4cc-962e-40dc-83fc-963d09d0d277 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 150 | 79d60170-2682-4f2d-aca2-786ff64bdcd8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38813 | b800504b-089c-4147-9918-fd05cec8bc9c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10950 | 0cffd3e8-7df8-449e-a6c5-794922c8cee8 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10288 | e5cd65cb-60a1-45fb-9cd0-4fb446e5eb03 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4573 | a713670c-1028-4f82-b7ee-43d814801d03 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10259 | 9168172f-04aa-49a3-af8c-9dc07b82fb72 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7811 | 6474f40b-456f-48d6-a36f-28edc6a5f3b0 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31329 | f0136e54-e33c-49c4-a8fa-aea862c8eaa2 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9153 | 87ef18ad-4861-42ba-a715-7a8658380d65 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PIURRY / gdsPNR "" (Book, UAE); tickets GF-722137053486(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-21T07:45:00 BUSINESS I FALCON GOLD SMART; priceDetails 2775 AED (base 2430, tax 345); modifyPrice base 2430, tax 345, penalty 0, payable 2775
- cleanup PIURRY: first Void 409 (cid e9627f72-61cd-456f-a299-b2c1619e0e2f), retry after 20 s 409 (cid 6c2b57e7-6f34-494c-a598-37a68c4c7c49)
- cleanup PIURRY: Void 409 cid 6c2b57e7-6f34-494c-a598-37a68c4c7c49 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
