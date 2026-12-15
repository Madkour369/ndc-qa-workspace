# GF-POS-02 - RT 1 ADT: change outbound only, inbound only, whole itinerary; Exchange the outbound-only offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-02, TC-RI-SEARCH-POS-03, TC-RI-SEARCH-POS-04, FLOW-V2-RI-PW-13; #66441 bug patterns: #68865, #78792
- **Verdict: FAIL**
- RT outbound-only exchange HTTP 200
- PNRs: QNMMEU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | RT booking changeable | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | inbound-only: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid c0c20639-317f-4a0c-bbe4-586a658f7b22) |
| 3 | Reshop | Boundary | inbound-only: amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | inbound-only: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | inbound-only: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | inbound-only: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | inbound-only: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | inbound-only: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on BAH-DXB 2027-01-22 [regraded offline from 07_Reshop_InboundOnly_D+39_req_res.json] |
| 9 | Reshop | Response field | inbound-only: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/40, baggageDetailsRefId dangling 0/40, null 40/40; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | inbound-only: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | inbound-only: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0 |
| 12 | Reshop | Positive | whole itinerary: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 74 offers (cid c1aa95b6-f19b-4554-98bc-34983f038ad5) |
| 13 | Reshop | Boundary | whole itinerary: amounts have at most 2 decimals (#78794) | PASS | 0/74 offers with >2 decimals |
| 14 | Reshop | Business Rule | whole itinerary: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 74 offers reconcile |
| 15 | Reshop | Business Rule | whole itinerary: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 16 | Reshop | Business Rule | whole itinerary: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 17 | Reshop | Business Rule | whole itinerary: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 18 | Reshop | Response field | whole itinerary: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-15 / BAH-DXB 2027-01-21 [regraded offline from 08_Reshop_BothLegs_D+32_D+38_req_res.json] |
| 19 | Reshop | Response field | whole itinerary: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/148, baggageDetailsRefId dangling 0/148, null 148/148; priceClasses 4, baggageDetails 0 |
| 20 | Reshop | Business Rule | whole itinerary: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 74 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 21 | Reshop | Business Rule | whole itinerary: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 22 | Eligibility | Positive | outbound-only: ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 23 | Reshop | Positive | outbound-only: Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 76a3b2a4-556e-4a0d-b79e-aa9dabf55c36) |
| 24 | Reshop | Boundary | outbound-only: amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 25 | Reshop | Business Rule | outbound-only: modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 26 | Reshop | Business Rule | outbound-only: baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 27 | Reshop | Business Rule | outbound-only: per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 28 | Reshop | Business Rule | outbound-only: all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 29 | Reshop | Response field | outbound-only: offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-16 [regraded offline from 11_outbound-only_Reshop_req_res.json] |
| 30 | Reshop | Response field | outbound-only: priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/40, baggageDetailsRefId dangling 0/40, null 40/40; priceClasses 4, baggageDetails 0 |
| 31 | Reshop | Business Rule | outbound-only: exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 32 | Reshop | Business Rule | outbound-only: one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 33 | Reprice | Positive | outbound-only: Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 189d5931-c91e-4811-9a5e-70eab287925d |
| 34 | Reprice | Response field | outbound-only: repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-16T07:45+512@2027-01-19T20:20 / reprice 501@2027-01-16T07:45+512@2027-01-19T20:20 |
| 35 | Reprice | Business Rule | outbound-only: repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 36 | Reprice | Business Rule | outbound-only: priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 37 | Exchange | Positive | outbound-only: Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid ef160333-f91c-4217-b174-80f39145203d; tickets null-722137051762(Booked) |
| 38 | Exchange | Response field | outbound-only: new ticket numbers returned and different from the original (#68830) | PASS | before 722137051761 / exchange 722137051762 |
| 39 | Exchange | Response field | outbound-only: voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 40 | Exchange | Response field | outbound-only: creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 41 | Exchange | Business Rule | outbound-only: Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 800 + tax 720 = 1520 AED |
| 42 | Exchange | Response field | outbound-only: flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501+512" / exchange "0501+0512" |
| 43 | Exchange | Response field | outbound-only: tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137051762","carrierCode":null}} |
| 44 | Exchange | Response field | outbound-only: Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-16T07:45+512@2027-01-19T20:20 / exchange 501@2027-01-16T07:45+512@2027-01-19T20:20 |
| 45 | Exchange | Business Rule | outbound-only: Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 46 | Exchange | Business Rule | outbound-only: Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 47 | Exchange | Response field | outbound-only: Exchange baggage/priceClass references resolve (#68545) | PASS | 0/2 dangling |
| 48 | Retrieve (post-exchange) | Integration | outbound-only: itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-16; have DXB-BAH 2027-01-16 / BAH-DXB 2027-01-19 |
| 49 | Retrieve (post-exchange) | Integration | outbound-only: ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137051761(Booked) / after GF-722137051762(Booked) / exchange 722137051762 |
| 50 | Retrieve (post-exchange) | Response field | outbound-only: voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 51 | Retrieve (post-exchange) | Response field | outbound-only: date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-16T07:45:00 |
| 52 | Retrieve (post-exchange) | Business Rule | outbound-only: Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 1520 AED (before 1520 AED) |
| 53 | Retrieve (post-exchange) | Integration | inbound flight kept unchanged after an outbound-only exchange (TC-RI-SEARCH-POS-02) | PASS | before GF0512 BAH-DXB 2027-01-19T20:20:00 / after GF0512 BAH-DXB 2027-01-19T20:20:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3671 | 1d39bd8f-50b1-48cf-9c97-79d434d11c76 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5660 | eb7963ca-1afd-48ed-bb68-9fbc6060ae68 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 36418cc0-c2b7-4dd3-b884-81988ad9b640 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38470 | cd4b3474-fe92-4e2b-b98e-7e8168913904 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9166 | c8e4da6f-f61e-4e1b-bd61-9a44351a763f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3514 | 3d5e3095-0657-4ba1-b689-016abfd9d31f | 06_Eligibility_req_res.json |
| 7 | Reshop_InboundOnly_D+39 | POST api/v2/Reissue/Reshop | 200 | 13021 | c0c20639-317f-4a0c-bbe4-586a658f7b22 | 07_Reshop_InboundOnly_D+39_req_res.json |
| 8 | Reshop_BothLegs_D+32_D+38 | POST api/v2/Reissue/Reshop | 200 | 11842 | c1aa95b6-f19b-4554-98bc-34983f038ad5 | 08_Reshop_BothLegs_D+32_D+38_req_res.json |
| 9 | outbound-only: Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9149 | 8a21e35a-2af9-4e04-9562-220ef6720ac9 | 09_outbound-only_Retrieve_BeforeReissue_req_res.json |
| 10 | outbound-only: Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3752 | 06dbee73-3834-40d3-874e-7b4ac860358e | 10_outbound-only_Eligibility_req_res.json |
| 11 | outbound-only: Reshop | POST api/v2/Reissue/Reshop | 200 | 10228 | 76a3b2a4-556e-4a0d-b79e-aa9dabf55c36 | 11_outbound-only_Reshop_req_res.json |
| 12 | outbound-only: Reprice | POST api/v2/Reissue/Reprice | 200 | 8018 | 189d5931-c91e-4811-9a5e-70eab287925d | 12_outbound-only_Reprice_req_res.json |
| 13 | outbound-only: Exchange | POST api/v2/Reissue/Exchange | 200 | 30474 | ef160333-f91c-4217-b174-80f39145203d | 13_outbound-only_Exchange_req_res.json |
| 14 | outbound-only: Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7827 | 9c71e66d-bd8f-486c-b252-a785a1f8d004 | 14_outbound-only_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF512 BAH-DXB 2027-01-19T20:20:00
- PNR QNMMEU / gdsPNR "" (Book, UAE); tickets GF-722137051761(Booked)
- outbound-only: chosen Reshop offer GF501 DXB-BAH 2027-01-16T07:45:00 | GF512 BAH-DXB 2027-01-19T20:20:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup QNMMEU: first Void 409 (cid 599bef2a-0e25-49c5-9497-10f6020b241f), retry after 20 s 409 (cid 498ddc93-477a-4cbc-8ce0-823a3644f059)
- cleanup QNMMEU: Void 409 cid 498ddc93-477a-4cbc-8ce0-823a3644f059 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
