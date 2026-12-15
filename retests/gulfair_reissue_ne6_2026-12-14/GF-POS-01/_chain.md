# GF-POS-01 - OW 1 ADT date change: full chain Search -> ... -> Exchange -> post-exchange Retrieve -> Void, plus Search price reference and void-after-reissue negatives

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-CAP-01, TC-RI-CAP-03, TC-RI-SEARCH-POS-01, TC-RI-REVIEW-POS-01, TC-RI-COMMIT-POS-01, TC-RI-RETRIEVE-INT-01, TC-RI-VOID-POS-01, TC-RI-VOID-NEG-01, TC-RI-VOID-NEG-02, TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-10, TC-RI-PRICING-BIZ-04, TC-RI-PRICING-BIZ-11, TC-RI-PRICING-BIZ-12, FLOW-V2-RI-01, FLOW-V2-RI-05, FLOW-V2-RI-PW-01, TC-RI-NFR-06; #66441 bug patterns: #68540, #68542, #68830, #69242, #79402, #80983, #78792, #68628, #78794, #68545, #68627, #68863, #68757, #69241, #69240
- **Verdict: FAIL**
- exchange ECONOMY SMART DXB-BAH D+30 -> D+37; Exchange HTTP 200
- PNRs: QOPXPO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 869290c9-15bd-4f64-8ff6-8aef8a674a4e) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-20 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 42688df1-1853-4690-9705-202df25074e6 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-20T07:45 / reprice 501@2027-01-20T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid c1aa244e-52d5-4584-8ced-86a787a1a319; tickets null-722137051760(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137051759 / exchange 722137051760 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137051760","carrierCode":null}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-20T07:45 / exchange 501@2027-01-20T07:45 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137051759(Booked) / after GF-722137051760(Booked) / exchange 722137051760 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-20T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |
| 32 | Reshop | Business Rule | offers[].priceDetails equals the V2 Search price of the same flight/RBD/family (#68757) | FAIL | Reshop priceDetails total 0 AED (base 0, tax 0) vs Search total 920 AED (base 560, tax 360); original booking total 920 AED; modifyPrice.totalPayable 0 |
| 33 | Reshop | Business Rule | taxDifference = new tax - original tax (not the full new tax) (#69241) | PASS | taxDifference 0; Search tax 360 - original tax 360 = 0 |
| 34 | Void | Negative | original (exchanged) ticket cannot be voided after reissue (TC-RI-VOID-NEG-01) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available "" |
| 35 | CancelAfterHold | Negative | CancelAfterHold on a reissued (ticketed) PNR is rejected (TC-RI-VOID-NEG-02) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available |
| 36 | Void | Positive | reissued ticket can be voided the same day (TC-RI-VOID-POS-01 / FLOW-V2-RI-05) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available ""; Retrieve voidCapability before the Void "VoidNotAllowed" |
| 37 | Eligibility | Business Rule | voided booking is not changeable (TC-RI-DT-BIZ-10) | BLOCKED | the reissued ticket could not be voided (Void 409), so there is no voided reissued booking to test |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2025 | 7ba3ccd2-4e30-4a87-acda-dbb3d062d4af | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5079 | b5ce67ce-3a58-4702-b022-5462105f4d5c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 417b1714-8b7c-4267-83d5-1ec0a7d8227d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37539 | df21e86b-fb71-44ed-9b35-ee923c2d8b10 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9177 | 5e55e53f-3dc6-485a-a9b4-2619a022447e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8700 | 2c59c759-f069-433f-a6fd-99b728a820cd | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3322 | c10c1b99-7dbe-4712-95b4-95b46f413ad9 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9496 | 869290c9-15bd-4f64-8ff6-8aef8a674a4e | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7506 | 42688df1-1853-4690-9705-202df25074e6 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 28291 | c1aa244e-52d5-4584-8ced-86a787a1a319 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8056 | ebe7d5d2-77e5-4d3a-8e7f-ee6c1e710c38 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1283 | ac534256-6e46-49ea-825b-78f453eed1c3 | 12_Search_SameDay_Reference_req_res.json |
| 13 | Void_OriginalExchangedTicket | POST api/v2/FlightBooking/Void | 409 | 429 | fa0eac8e-79e6-4fc9-a149-8080611edcaa | 13_Void_OriginalExchangedTicket_req_res.json |
| 14 | CancelAfterHold_OnReissuedPNR | POST api/v2/FlightBooking/CancelAfterHold | 409 | 445 | 9b02144f-aa6e-49ad-b07d-7e4dcb2d49f9 | 14_CancelAfterHold_OnReissuedPNR_req_res.json |
| 15 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8249 | 5eef56aa-2c86-4e79-8f36-4be0f3a8f1ae | 15_Retrieve_BeforeVoid_req_res.json |
| 16 | Void | POST api/v2/FlightBooking/Void | 409 | 420 | 805c90cd-9893-44bc-a955-ae2df612b2e2 | 16_Void_req_res.json |
| 17 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 7932 | 76be7099-a4d2-4d08-bb56-a718361634c5 | 17_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QOPXPO / gdsPNR "" (Book, UAE); tickets GF-722137051759(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-20T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup QOPXPO: Void 409 cid 805c90cd-9893-44bc-a955-ae2df612b2e2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup QOPXPO: first Void 409 (cid ad470ae9-3a84-4a31-a371-ab2deed517a8), retry after 20 s 409 (cid 0e8549b2-f9f0-47ee-a7b1-686b870a7442)
- cleanup QOPXPO: Void 409 cid 0e8549b2-f9f0-47ee-a7b1-686b870a7442 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
