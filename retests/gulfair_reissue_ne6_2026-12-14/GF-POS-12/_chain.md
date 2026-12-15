# GF-POS-12 - Multiple exchanges: reissue the reissued booking twice (repeat reissue chain)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-REPEAT-POS-06, TC-RI-REPEAT-BND-02, FLOW-V2-RI-04; #66441 bug patterns: #68627
- **Verdict: FAIL**
- 1st HTTP 200, 2nd HTTP 200, 3rd HTTP 200
- PNRs: TIQMUO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | 1st: ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | 1st: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 4e73672c-af59-431c-853b-b977cef13413) |
| 3 | Reshop | Boundary | 1st: amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | 1st: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | 1st: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | 1st: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | 1st: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | 1st: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-17 [regraded offline from 08_1st_Reshop_req_res.json] |
| 9 | Reshop | Response field | 1st: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | 1st: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | 1st: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | 1st: Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 8465908e-1b0f-4c82-b8ac-7ee2f6619637 |
| 13 | Reprice | Response field | 1st: repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-17T07:45 / reprice 501@2027-01-17T07:45 |
| 14 | Reprice | Business Rule | 1st: repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | 1st: priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | 1st: Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 91ed9118-62b5-44fd-8bd0-b749f18f4bf4; tickets null-722137052034(Booked) |
| 17 | Exchange | Response field | 1st: new ticket numbers returned and different from the original (#68830) | PASS | before 722137052033 / exchange 722137052034 |
| 18 | Exchange | Response field | 1st: voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | 1st: creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | 1st: Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 21 | Exchange | Response field | 1st: flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | 1st: tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052034","carrierCode":null}} |
| 23 | Exchange | Response field | 1st: Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-17T07:45 / exchange 501@2027-01-17T07:45 |
| 24 | Exchange | Business Rule | 1st: Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 25 | Exchange | Business Rule | 1st: Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | 1st: Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | 1st: itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-17; have DXB-BAH 2027-01-17 |
| 28 | Retrieve (post-exchange) | Integration | 1st: ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052033(Booked) / after GF-722137052034(Booked) / exchange 722137052034 |
| 29 | Retrieve (post-exchange) | Response field | 1st: voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | 1st: date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-17T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | 1st: Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |
| 32 | Eligibility | Positive | 2nd: ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 33 | Reshop | Positive | 2nd: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 87f5c533-2058-4d25-a2aa-11e714b76df7) |
| 34 | Reshop | Boundary | 2nd: amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 35 | Reshop | Business Rule | 2nd: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 36 | Reshop | Business Rule | 2nd: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 37 | Reshop | Business Rule | 2nd: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 38 | Reshop | Business Rule | 2nd: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 39 | Reshop | Response field | 2nd: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-21 [regraded offline from 14_2nd_Reshop_req_res.json] |
| 40 | Reshop | Response field | 2nd: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 41 | Reshop | Business Rule | 2nd: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 42 | Reshop | Business Rule | 2nd: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 43 | Reprice | Positive | 2nd: Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid cfcf5d00-2db3-411c-bb28-5bf07d083eaa |
| 44 | Reprice | Response field | 2nd: repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-21T07:45 / reprice 501@2027-01-21T07:45 |
| 45 | Reprice | Business Rule | 2nd: repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 100 / reprice 100 |
| 46 | Reprice | Business Rule | 2nd: priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 47 | Exchange | Positive | 2nd: Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 99b14dfe-8b14-4adf-8d88-2ba56925dd73; tickets null-722137052035(Booked) |
| 48 | Exchange | Response field | 2nd: new ticket numbers returned and different from the original (#68830) | PASS | before 722137052034 / exchange 722137052035 |
| 49 | Exchange | Response field | 2nd: voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 50 | Exchange | Response field | 2nd: creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 51 | Exchange | Business Rule | 2nd: Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 52 | Exchange | Response field | 2nd: flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 53 | Exchange | Response field | 2nd: tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052035","carrierCode":null}} |
| 54 | Exchange | Response field | 2nd: Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-21T07:45 / exchange 501@2027-01-21T07:45 |
| 55 | Exchange | Business Rule | 2nd: Exchange payable equals the repriced payable (#80983) | PASS | reprice 100 / exchange 100 |
| 56 | Exchange | Business Rule | 2nd: Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 57 | Exchange | Response field | 2nd: Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 58 | Retrieve (post-exchange) | Integration | 2nd: itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 59 | Retrieve (post-exchange) | Integration | 2nd: ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052034(Booked) / after GF-722137052035(Booked) / exchange 722137052035 |
| 60 | Retrieve (post-exchange) | Response field | 2nd: voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 61 | Retrieve (post-exchange) | Response field | 2nd: date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-17T07:45:00 / after 2027-01-21T07:45:00 |
| 62 | Retrieve (post-exchange) | Business Rule | 2nd: Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |
| 63 | Eligibility | Positive | 3rd: ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 64 | Reshop | Positive | 3rd: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid ae79b1d2-a460-4abc-a0d8-850f74714e98) |
| 65 | Reshop | Boundary | 3rd: amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 66 | Reshop | Business Rule | 3rd: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 67 | Reshop | Business Rule | 3rd: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 68 | Reshop | Business Rule | 3rd: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 69 | Reshop | Business Rule | 3rd: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 70 | Reshop | Response field | 3rd: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-24 [regraded offline from 20_3rd_Reshop_req_res.json] |
| 71 | Reshop | Response field | 3rd: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 72 | Reshop | Business Rule | 3rd: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 73 | Reshop | Business Rule | 3rd: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 74 | Reprice | Positive | 3rd: Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 0fea5df4-70e7-47fa-a183-795a4cd41712 |
| 75 | Reprice | Response field | 3rd: repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-24T07:45 / reprice 501@2027-01-24T07:45 |
| 76 | Reprice | Business Rule | 3rd: repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 100 / reprice 100 |
| 77 | Reprice | Business Rule | 3rd: priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 78 | Exchange | Positive | 3rd: Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 9abff9ba-5382-4c3c-98df-b0dd92aac615; tickets null-722137052104(Booked) |
| 79 | Exchange | Response field | 3rd: new ticket numbers returned and different from the original (#68830) | PASS | before 722137052035 / exchange 722137052104 |
| 80 | Exchange | Response field | 3rd: voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 81 | Exchange | Response field | 3rd: creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 82 | Exchange | Business Rule | 3rd: Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 83 | Exchange | Response field | 3rd: flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 84 | Exchange | Response field | 3rd: tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052104","carrierCode":null}} |
| 85 | Exchange | Response field | 3rd: Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-24T07:45 / exchange 501@2027-01-24T07:45 |
| 86 | Exchange | Business Rule | 3rd: Exchange payable equals the repriced payable (#80983) | PASS | reprice 100 / exchange 100 |
| 87 | Exchange | Business Rule | 3rd: Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 88 | Exchange | Response field | 3rd: Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 89 | Retrieve (post-exchange) | Integration | 3rd: itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-24; have DXB-BAH 2027-01-24 |
| 90 | Retrieve (post-exchange) | Integration | 3rd: ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052035(Booked) / after GF-722137052104(Booked) / exchange 722137052104 |
| 91 | Retrieve (post-exchange) | Response field | 3rd: voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 92 | Retrieve (post-exchange) | Response field | 3rd: date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-21T07:45:00 / after 2027-01-24T07:45:00 |
| 93 | Retrieve (post-exchange) | Business Rule | 3rd: Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1401 | 3488dc0f-a5a9-411b-9a55-9479e58568a2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4979 | 7ef6238e-e3bf-478c-9d30-80e68ccf2271 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | 3207f733-2391-4b30-ae54-1dcf9f74eccd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37871 | dd7c6c15-7ad3-4e53-9d19-87a910a61f51 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9651 | 041582f5-356e-4f5c-ad40-cf1d7bd391cc | 05_Retrieve_req_res.json |
| 6 | 1st: Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9613 | f4a50aa2-85e6-4f28-93c6-3d28ed296048 | 06_1st_Retrieve_BeforeReissue_req_res.json |
| 7 | 1st: Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3869 | eb8e79cf-47e7-4144-bb37-746cdcb186d8 | 07_1st_Eligibility_req_res.json |
| 8 | 1st: Reshop | POST api/v2/Reissue/Reshop | 200 | 11339 | 4e73672c-af59-431c-853b-b977cef13413 | 08_1st_Reshop_req_res.json |
| 9 | 1st: Reprice | POST api/v2/Reissue/Reprice | 200 | 7481 | 8465908e-1b0f-4c82-b8ac-7ee2f6619637 | 09_1st_Reprice_req_res.json |
| 10 | 1st: Exchange | POST api/v2/Reissue/Exchange | 200 | 29357 | 91ed9118-62b5-44fd-8bd0-b749f18f4bf4 | 10_1st_Exchange_req_res.json |
| 11 | 1st: Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8061 | bbf2f92c-8ccb-4f11-95ad-0056b8e50846 | 11_1st_Retrieve_AfterExchange_req_res.json |
| 12 | 2nd: Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 7944 | 252d6347-8f86-4eae-82f5-6984db1d7cab | 12_2nd_Retrieve_BeforeReissue_req_res.json |
| 13 | 2nd: Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4099 | 2e697721-660f-4948-a08d-c8686cdd09e0 | 13_2nd_Eligibility_req_res.json |
| 14 | 2nd: Reshop | POST api/v2/Reissue/Reshop | 200 | 10665 | 87f5c533-2058-4d25-a2aa-11e714b76df7 | 14_2nd_Reshop_req_res.json |
| 15 | 2nd: Reprice | POST api/v2/Reissue/Reprice | 200 | 7792 | cfcf5d00-2db3-411c-bb28-5bf07d083eaa | 15_2nd_Reprice_req_res.json |
| 16 | 2nd: Exchange | POST api/v2/Reissue/Exchange | 200 | 31150 | 99b14dfe-8b14-4adf-8d88-2ba56925dd73 | 16_2nd_Exchange_req_res.json |
| 17 | 2nd: Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8342 | 86e7f89a-7f60-40d3-88e3-ef363627bc52 | 17_2nd_Retrieve_AfterExchange_req_res.json |
| 18 | 3rd: Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8363 | 92e72a23-03c0-4818-878b-75669a689b66 | 18_3rd_Retrieve_BeforeReissue_req_res.json |
| 19 | 3rd: Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4485 | 7effe3b5-2354-4d95-90d7-b4de46f6373f | 19_3rd_Eligibility_req_res.json |
| 20 | 3rd: Reshop | POST api/v2/Reissue/Reshop | 200 | 10912 | ae79b1d2-a460-4abc-a0d8-850f74714e98 | 20_3rd_Reshop_req_res.json |
| 21 | 3rd: Reprice | POST api/v2/Reissue/Reprice | 200 | 8089 | 0fea5df4-70e7-47fa-a183-795a4cd41712 | 21_3rd_Reprice_req_res.json |
| 22 | 3rd: Exchange | POST api/v2/Reissue/Exchange | 200 | 31615 | 9abff9ba-5382-4c3c-98df-b0dd92aac615 | 22_3rd_Exchange_req_res.json |
| 23 | 3rd: Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8155 | 1c904b2a-0908-47f0-9b84-7bca72c4fd17 | 23_3rd_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR TIQMUO / gdsPNR "" (Book, UAE); tickets GF-722137052033(Booked)
- 1st: chosen Reshop offer GF501 DXB-BAH 2027-01-17T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- 2nd: chosen Reshop offer GF501 DXB-BAH 2027-01-21T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 100 AED (base 100, tax 0); modifyPrice base 100, tax 0, penalty 0, payable 100
- 3rd: chosen Reshop offer GF501 DXB-BAH 2027-01-24T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 100 AED (base 100, tax 0); modifyPrice base 100, tax 0, penalty 0, payable 100
- 3rd exchange: HTTP 200
- cleanup TIQMUO: first Void 409 (cid 80b46d72-0a25-4b4c-a90b-6684101a7576), retry after 20 s 409 (cid c02dcb4c-508b-4666-aff0-5c5cc704bed0)
- cleanup TIQMUO: Void 409 cid c02dcb4c-508b-4666-aff0-5c5cc704bed0 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
