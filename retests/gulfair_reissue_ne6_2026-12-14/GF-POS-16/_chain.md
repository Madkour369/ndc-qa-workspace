# GF-POS-16 - KSA selector (SAR) RUH-BAH date change exchange: currency kept

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-PRICING-BIZ-12, TC-RI-PRICING-BIZ-13; #66441 bug patterns: #68543
- **Verdict: FAIL**
- KSA SAR exchange HTTP 200
- PNRs: TBZFLS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 24 offers (cid 8147636d-2afc-4795-b219-6c3fd314e6f2) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/24 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 24 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency SAR (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all SAR |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on RUH-BAH 2027-01-20 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/24, baggageDetailsRefId dangling 0/24, null 24/24; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 24 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid fe7b2145-57e4-440f-b494-ae8b828f1339 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 162@2027-01-20T06:50 / reprice 162@2027-01-20T06:50 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 8 / reprice 8 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 08c40e19-dedb-4fa1-92ba-6e083032ed20; tickets null-722137052115(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137052114 / exchange 722137052115 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 254 + tax 476 = 730 SAR |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "162" / exchange "0162" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052115","carrierCode":null}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 162@2027-01-20T06:50 / exchange 162@2027-01-20T06:50 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 8 / exchange 8 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency SAR (#68543) | PASS | currencies SAR |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want RUH-BAH 2027-01-20; have RUH-BAH 2027-01-20 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052114(Booked) / after GF-722137052115(Booked) / exchange 722137052115 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T06:50:00 / after 2027-01-20T06:50:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 730 SAR (before 730 SAR) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1340 | 9da12a4a-5175-49ae-9e47-c153dbde045e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5430 | 09943617-0eff-4490-b8b2-aeb43573d87f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 2b5f618e-5bf6-420c-b603-5de4b8e27b6d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37775 | 11738a98-ad76-4567-ace2-b9e60b37832b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8950 | 4ab18517-d8bf-45f6-acc4-f0bea12d6e2e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8555 | 56b4a9f5-8aaf-4dcf-9d05-02315e5da7d2 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3693 | b5ebed58-476e-48ff-9e25-045cf9a3e83b | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10615 | 8147636d-2afc-4795-b219-6c3fd314e6f2 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8139 | fe7b2145-57e4-440f-b494-ae8b828f1339 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 29908 | 08c40e19-dedb-4fa1-92ba-6e083032ed20 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7951 | 13dfe7ff-5963-4341-82e5-7419ca0bc7d0 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 730 SAR ECONOMY W ECONOMY SMART canBeHeld true: GF162 RUH-BAH 2027-01-13T06:50:00
- PNR TBZFLS / gdsPNR "" (Book, KSA); tickets GF-722137052114(Booked)
- chosen Reshop offer GF162 RUH-BAH 2027-01-20T06:50:00 ECONOMY W ECONOMY SMART; priceDetails 8 SAR (base 8, tax 0); modifyPrice base 8, tax 0, penalty 0, payable 8
- cleanup TBZFLS: first Void 409 (cid 10237baf-fe7b-4c95-8cad-969e12664ae8), retry after 20 s 409 (cid 3abbd8f0-4919-421a-a95b-0abeca58107b)
- cleanup TBZFLS: Void 409 cid 3abbd8f0-4919-421a-a95b-0abeca58107b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
