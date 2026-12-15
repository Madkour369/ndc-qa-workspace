# GF-POS-01 - OW 1 ADT date change: full chain Search -> ... -> Exchange -> post-exchange Retrieve -> Void, plus Search price reference and void-after-reissue negatives

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Positive; #66441 test cases: TC-RI-CAP-01, TC-RI-CAP-03, TC-RI-SEARCH-POS-01, TC-RI-REVIEW-POS-01, TC-RI-COMMIT-POS-01, TC-RI-RETRIEVE-INT-01, TC-RI-VOID-POS-01, TC-RI-VOID-NEG-01, TC-RI-VOID-NEG-02, TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-10, TC-RI-PRICING-BIZ-04, TC-RI-PRICING-BIZ-11, TC-RI-PRICING-BIZ-12, FLOW-V2-RI-01, FLOW-V2-RI-05, FLOW-V2-RI-PW-01, TC-RI-NFR-06; #66441 bug patterns: #68540, #68542, #68830, #69242, #79402, #80983, #78792, #68628, #78794, #68545, #68627, #68863, #68757, #69241, #69240
- **Verdict: FAIL**
- exchange ECONOMY SMART DXB-BAH D+30 -> D+37; Exchange HTTP 200
- PNRs: ROYUQE (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid ac8611df-b086-45ee-802e-c8fafb4bddc4) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency SAR (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all SAR |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | all on DXB-BAH 2027-01-21 |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 947b9ef7-b22e-4cc0-92ed-07c5d93af96f |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-21T07:45 / reprice 501@2027-01-21T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid ed80a35c-73d3-45f3-9d97-a02bba68eb4e; tickets GF-722137053874(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137054023 / exchange 722137053874 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-15T00:00:00, ticketingDate 2026-12-15T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 594 + tax 372 = 966 SAR |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | PASS | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137053874","carrierCode":"GF"}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-21T07:45 / exchange 501@2027-01-21T07:45 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency SAR (#68543) | PASS | currencies SAR |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-21; have DXB-BAH 2027-01-21 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137054023(Booked) / after GF-722137053874(Booked) / exchange 722137053874 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-14T07:45:00 / after 2027-01-21T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 966 SAR (before 966 SAR) |
| 32 | Reshop | Business Rule | offers[].priceDetails equals the V2 Search price of the same flight/RBD/family (#68757) | FAIL | Reshop priceDetails total 0 SAR (base 0, tax 0) vs Search total 966 SAR (base 594, tax 372); original booking total 966 SAR; modifyPrice.totalPayable 0 |
| 33 | Reshop | Business Rule | taxDifference = new tax - original tax (not the full new tax) (#69241) | PASS | taxDifference 0; Search tax 372 - original tax 372 = 0 |
| 34 | Void | Negative | original (exchanged) ticket cannot be voided after reissue (TC-RI-VOID-NEG-01) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available "" |
| 35 | CancelAfterHold | Negative | CancelAfterHold on a reissued (ticketed) PNR is rejected (TC-RI-VOID-NEG-02) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available |
| 36 | Void | Positive | reissued ticket can be voided the same day (TC-RI-VOID-POS-01 / FLOW-V2-RI-05) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available ""; Retrieve voidCapability before the Void "VoidNotAllowed" |
| 37 | Eligibility | Business Rule | voided booking is not changeable (TC-RI-DT-BIZ-10) | BLOCKED | the reissued ticket could not be voided (Void 409), so there is no voided reissued booking to test |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6476 | 5d0646a9-e832-49ba-ac53-a91c67f747a5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6182 | 8c6d37c2-6f9c-4f0c-ab82-5cffbfad2e99 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 989 | 8ee6095e-3f87-41ab-87d3-8074b4419504 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49969 | 001b15ff-6fc8-428e-b76b-dc0c43826dd5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11977 | 4b46853b-0927-49e5-9172-2d56b063c4e3 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11312 | 26fc5596-5aea-45df-a8a7-805ac316f2a4 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5901 | 4eabafb6-67f1-49d0-a1e8-cb00b9f0c5f8 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11032 | ac8611df-b086-45ee-802e-c8fafb4bddc4 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8179 | 947b9ef7-b22e-4cc0-92ed-07c5d93af96f | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34703 | ed80a35c-73d3-45f3-9d97-a02bba68eb4e | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11239 | c43803d0-55d3-49ce-a9e7-138035edba90 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 1695 | def91b39-6a93-4d1b-8da4-6590636199dc | 12_Search_SameDay_Reference_req_res.json |
| 13 | Void_OriginalExchangedTicket | POST api/v2/FlightBooking/Void | 409 | 419 | 4dae388e-376d-4a58-a806-c78652ee182a | 13_Void_OriginalExchangedTicket_req_res.json |
| 14 | CancelAfterHold_OnReissuedPNR | POST api/v2/FlightBooking/CancelAfterHold | 409 | 422 | 195ae744-ca9d-4e20-9eaa-f24da4ae5810 | 14_CancelAfterHold_OnReissuedPNR_req_res.json |
| 15 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10060 | 4e5fa15e-54a1-47ca-994f-18ae6062a49d | 15_Retrieve_BeforeVoid_req_res.json |
| 16 | Void | POST api/v2/FlightBooking/Void | 409 | 470 | 4ca38770-f30f-4de7-aa79-c1423cbbf592 | 16_Void_req_res.json |
| 17 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8569 | e26f8310-0e81-4594-ae9d-be7c301002ff | 17_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROYUQE / gdsPNR "" (Book, KSA); tickets GF-722137054023(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-21T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 SAR (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup ROYUQE: Void 409 cid 4ca38770-f30f-4de7-aa79-c1423cbbf592 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup ROYUQE: first Void 409 (cid 18985b5a-e6f9-4b4e-a996-a3fcf50fe0b4), retry after 20 s 409 (cid b1c145f4-7374-410f-9df0-74f4ff628418)
- cleanup ROYUQE: Void 409 cid b1c145f4-7374-410f-9df0-74f4ff628418 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
