# GF-POS-15 - Hold -> Eligibility on the held booking -> BookAfterHold -> reissue exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-DT-BIZ-02, TC-RI-DT-BIZ-09, FLOW-V2-RI-02, TC-RI-REG-02; #66441 bug patterns: -
- **Verdict: FAIL**
- BookAfterHold exchange HTTP 200
- PNRs: QUXDSG (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Business Rule | held (not ticketed) booking is not changeable (TC-RI-DT-BIZ-09) | PASS | HTTP 200 {"isChangeable":false} |
| 2 | BookAfterHold | Positive | BookAfterHold tickets the hold | PASS | GF-722137052037(Booked) |
| 3 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 4 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 649d568f-8263-441b-89af-714637a447b9) |
| 5 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 6 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 7 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 8 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 9 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 10 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-20 [regraded offline from 11_Reshop_req_res.json] |
| 11 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 12 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 13 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 14 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid e9aec730-545d-430b-a1b8-5116073a39fa |
| 15 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-20T07:45 / reprice 501@2027-01-20T07:45 |
| 16 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 17 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 18 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 3681b94c-6bd9-47f1-b6ed-170113acf30f; tickets null-722137052038(Booked) |
| 19 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137052037 / exchange 722137052038 |
| 20 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 21 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 22 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 23 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 24 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052038","carrierCode":null}} |
| 25 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-20T07:45 / exchange 501@2027-01-20T07:45 |
| 26 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 27 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 28 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 29 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 30 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052037(Booked) / after GF-722137052038(Booked) / exchange 722137052038 |
| 31 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 32 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-20T07:45:00 |
| 33 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1255 | 93fc6f23-7f75-43a2-b892-62468bb2af8a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4879 | d8d4b2eb-d65a-459d-847b-5a35b20acd30 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | 199b48f3-294a-4933-9199-18e80afed954 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13092 | 5e31b274-ef70-4981-9dcb-7454d21af78c | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3261 | 9027310d-4b11-493b-99c7-7489b68778b4 | 05_Retrieve_req_res.json |
| 6 | Eligibility_HeldNotTicketed | POST api/v2/Reissue/Eligibility | 200 | 2958 | c0204a96-8707-4873-a108-03703388ec6e | 06_Eligibility_HeldNotTicketed_req_res.json |
| 7 | PnrReprice | POST api/v2/FlightBooking/PnrReprice | 409 | 142 | 5a1cc246-190c-486f-9642-991bd01a7e34 | 07_PnrReprice_req_res.json |
| 8 | BookAfterHold | POST api/v2/FlightBooking/BookAfterHold | 200 | 19281 | a134f007-5dca-4787-8d93-0b37c516bb37 | 08_BookAfterHold_req_res.json |
| 9 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8308 | 4857cd7f-3ea1-42d2-ab38-5507c1a9a4dc | 09_Retrieve_BeforeReissue_req_res.json |
| 10 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3525 | df0fa4d6-ed2e-420f-9679-66c3bd7a19f7 | 10_Eligibility_req_res.json |
| 11 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9200 | 649d568f-8263-441b-89af-714637a447b9 | 11_Reshop_req_res.json |
| 12 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7968 | e9aec730-545d-430b-a1b8-5116073a39fa | 12_Reprice_req_res.json |
| 13 | Exchange | POST api/v2/Reissue/Exchange | 200 | 28614 | 3681b94c-6bd9-47f1-b6ed-170113acf30f | 13_Exchange_req_res.json |
| 14 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7956 | 4f756eac-d4a6-44cb-8f54-b7565a644b2a | 14_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QUXDSG / gdsPNR "" (Hold, UAE); tickets none
- chosen Reshop offer GF501 DXB-BAH 2027-01-20T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup QUXDSG: first Void 409 (cid 761a92c7-f55d-4a1b-adbc-7fc92514bd0f), retry after 20 s 409 (cid c6ecb2ea-2c6f-4b53-b43e-1994928b7a66)
- cleanup QUXDSG: Void 409 cid c6ecb2ea-2c6f-4b53-b43e-1994928b7a66 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
