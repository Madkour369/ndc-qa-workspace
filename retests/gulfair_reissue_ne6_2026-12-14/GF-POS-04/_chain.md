# GF-POS-04 - 1 ADT + 1 INF OW date change exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-03, TC-RI-REVIEW-POS-02; #66441 bug patterns: #78792
- **Verdict: FAIL**
- ADT+INF exchange HTTP 200
- PNRs: TJIIBG (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 0a708c80-34b6-4b24-a4b7-e6b5b4b4b809) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | every offer has a journey on DXB-BAH 2027-01-20 [regraded offline from 08_Reshop_req_res.json] |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/40, baggageDetailsRefId dangling 0/40, null 40/40; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid af1946a3-b3b5-4c3e-8deb-7f39bc659f57 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-20T07:45 / reprice 501@2027-01-20T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid 085d37bd-f6ee-473d-bac1-9a7f5ddaf8e7; tickets null-722137052064(Booked), null-722137052124(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137052062,722137052063 / exchange 722137052064,722137052124 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 620 + tax 400 = 1020 AED |
| 21 | Exchange | Response field | flight number format same as Reshop/Reprice (TC-RI-SEARCH-VAL-03) | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| 22 | Exchange | Response field | tickets carry carrierCode and ticketStatus (TC-RI-COMMIT-POS-01) | FAIL | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137052064","carrierCode":null},"PAX2":{"ticketStatus":"Booked","ticketNumber":"722137052124","carrierCode":null}} |
| 23 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | PASS | reprice 501@2027-01-20T07:45 / exchange 501@2027-01-20T07:45 |
| 24 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 25 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 26 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/2 dangling |
| 27 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 28 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137052062(Booked), GF-722137052063(Booked) / after GF-722137052064(Booked), GF-722137052124(Booked) / exchange 722137052064,722137052124 |
| 29 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 30 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-20T07:45:00 |
| 31 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 1020 AED (before 1020 AED) |
| 32 | Reshop | Response field | per-passenger-type breakdown has ADT and INF (TC-RI-REVIEW-POS-02) | PASS | ADTx1:0/pen 0, INFx1:0/pen 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2100 | a04f4379-e517-443e-8795-1f5e1f9fdf04 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5382 | 56ac39c5-3ac6-413d-97b9-b437a0ac02e5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 64107844-ebe3-4a19-b150-e4418c94df58 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43261 | 2eb157c5-924b-4bd6-ad84-5a456e166976 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9894 | 2d991d21-075f-471a-813b-7d76e0162d52 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10259 | 83da1bac-fb15-4e73-a2dd-3ff3027cbef0 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3843 | 264b8f59-1a9b-462d-be4e-a545866218e8 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10877 | 0a708c80-34b6-4b24-a4b7-e6b5b4b4b809 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9038 | af1946a3-b3b5-4c3e-8deb-7f39bc659f57 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34027 | 085d37bd-f6ee-473d-bac1-9a7f5ddaf8e7 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8964 | 3071ba65-762e-4f37-b0d9-051d5f160dfd | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR TJIIBG / gdsPNR "" (Book, UAE); tickets GF-722137052062(Booked), GF-722137052063(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-20T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup TJIIBG: first Void 409 (cid af00ebd8-3552-40c1-b6c0-20efd56d4c41), retry after 20 s 409 (cid 3d6bcc8e-97e5-4422-b693-82d4ab33089f)
- cleanup TJIIBG: Void 409 cid 3d6bcc8e-97e5-4422-b693-82d4ab33089f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
