# GF-POS-05 - 2 ADT + 1 CHD + 1 INF RT whole-itinerary date change exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-04, FLOW-V2-RI-PW-12, TC-RI-PRICING-BIZ-05; #66441 bug patterns: #79402, #78792
- **Verdict: FAIL**
- family RT exchange HTTP 200
- PNRs: TMERMT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 74 offers (cid f71ea509-4054-4f57-83f2-8dde1c20f2e8) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/74 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 74 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-15 / BAH-DXB 2027-01-21 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/592, baggageDetailsRefId dangling 0/592, null 592/592; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 74 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid f66907b6-5dd2-4c37-94ba-75288f38ff64 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 509@2027-01-15T19:00+508@2027-01-21T15:50 / reprice 509@2027-01-15T19:00+508@2027-01-21T15:50 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 849950fb-73a9-4e3c-9d70-f713171e02e1; tickets null-722137052129(Booked), null-722137052132(Booked), null-722137052069(Booked), null-722137052070(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137052065,722137052066,722137052067,722137052068 / exchange 722137052129,722137052132,722137052069,722137052070 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 2330 + tax 2250 = 4580 AED |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "509+508" / exchange "0509+0508" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052129","carrierCode":null},"PAX2":{"ticketStatus":"Booked","ticketNumber":"722137052132","carrierCode":null},"PAX3":{"ticketStatus":"Booked","ti |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 509@2027-01-15T19:00+508@2027-01-21T15:50 / exchange 509@2027-01-15T19:00+508@2027-01-21T15:50 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/8 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-15 / BAH-DXB 2027-01-21; have DXB-BAH 2027-01-15 / BAH-DXB 2027-01-21 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052065(Booked), GF-722137052066(Booked), GF-722137052067(Booked), GF-722137052068(Booked) / after GF-722137052129(Booked), GF-722137052132(Booked), GF-722137052069(Booked), GF-722137052070(Booked) / exchange 722137052129,722137052132,722137052069,722137052070 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-15T19:00:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 4580 AED (before 4580 AED) |
| 32 | Reshop | Response field | one breakdown line per passenger type (ADT x2, CHD x1, INF x1) (TC-RI-PRICING-BIZ-05) | PASS | ADTx2,CHDx1,INFx1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4169 | 0f472544-a7f5-4452-b9d6-ec6a893029a4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6139 | 1d253ba5-f62a-4821-ad2b-d933bebd51d3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 188 | 11ef0ae4-33f0-4414-9797-b94b2d36040c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49030 | 26fa6666-d95b-48dd-9551-2019e10eb1b6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12250 | c58092c7-9a9b-4433-9c2e-a05d790efd8b | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12515 | 3f7b34e7-7026-417e-9c2f-d138c603daf6 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4589 | fb6dcebf-a2c6-420e-ab73-ef64a6291998 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 16395 | f71ea509-4054-4f57-83f2-8dde1c20f2e8 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10687 | f66907b6-5dd2-4c37-94ba-75288f38ff64 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 50087 | 849950fb-73a9-4e3c-9d70-f713171e02e1 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10764 | e8e6fa9a-16a3-43ac-aa24-c9d5fc5423ea | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 5450 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-19T09:40:00
- PNR TMERMT / gdsPNR "" (Book, UAE); tickets GF-722137052065(Booked), GF-722137052066(Booked), GF-722137052067(Booked), GF-722137052068(Booked)
- chosen Reshop offer GF509 DXB-BAH 2027-01-15T19:00:00 | GF508 BAH-DXB 2027-01-21T15:50:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- penalty per type: {"ADT":0,"CHD":0,"INF":0}; lines ADTx2,CHDx1,INFx1
- cleanup TMERMT: first Void 409 (cid 1dd7830e-f0cc-4cf9-9364-e8c5f48d251c), retry after 20 s 409 (cid 84a61146-2d82-4d24-a960-45ec070eee2c)
- cleanup TMERMT: Void 409 cid 84a61146-2d82-4d24-a960-45ec070eee2c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
