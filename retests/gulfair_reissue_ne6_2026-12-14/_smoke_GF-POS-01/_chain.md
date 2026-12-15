# GF-POS-01 - OW 1 ADT date change: full chain Search -> ... -> Exchange -> post-exchange Retrieve -> Void, plus Search price reference and void-after-reissue negatives

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-CAP-01, TC-RI-CAP-03, TC-RI-SEARCH-POS-01, TC-RI-REVIEW-POS-01, TC-RI-COMMIT-POS-01, TC-RI-RETRIEVE-INT-01, TC-RI-VOID-POS-01, TC-RI-VOID-NEG-01, TC-RI-VOID-NEG-02, TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-10, TC-RI-PRICING-BIZ-04, TC-RI-PRICING-BIZ-11, TC-RI-PRICING-BIZ-12, FLOW-V2-RI-01, FLOW-V2-RI-05, FLOW-V2-RI-PW-01, TC-RI-NFR-06; #66441 bug patterns: #68540, #68542, #68830, #69242, #79402, #80983, #78792, #68628, #78794, #68545, #68627, #68863, #68757, #69241, #69240
- **Verdict: FAIL**
- exchange ECONOMY SMART DXB-BAH D+30 -> D+37; Exchange HTTP 200
- PNRs: QVKWGD (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | ticketed booking is changeable (TC-RI-DT-BIZ-01) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Positive | Reshop returns offers (TC-RI-SEARCH-POS) | PASS | 20 offers (cid 7dfa17c6-43d4-41b6-92f3-d9ffb13612b3) |
| 3 | Reshop | Boundary | amounts have at most 2 decimals (#78794) | PASS | 0/20 offers with >2 decimals |
| 4 | Reshop | Business Rule | modifyPrice baseDifference+taxDifference+penalty = totalPayable (#78792 / TC-RI-PRICING-BIZ-04) | PASS | all 20 offers reconcile |
| 5 | Reshop | Business Rule | baseDifference+taxDifference = totalPayableWithoutPenalty (#68628) | PASS | reconciles |
| 6 | Reshop | Business Rule | per-passenger lines add up to totalPayable (TC-RI-PRICING-BIZ-05) | PASS | reconciles |
| 7 | Reshop | Business Rule | all amounts in the booking currency AED (#68543 / TC-RI-PRICING-BIZ-12) | PASS | all AED |
| 8 | Reshop | Response field | offers match requested route and date (#68865 / TC-RI-SEARCH-POS-01) | PASS | all on DXB-BAH 2027-01-20 |
| 9 | Reshop | Response field | priceClass / baggage references resolve (#68545) | PASS | priceClassRefId unresolved 0/20, baggageDetailsRefId dangling 0/20, null 20/20; priceClasses 4, baggageDetails 0 |
| 10 | Reshop | Business Rule | exchange penalty text returned (rulesAndPenalties) (#69240 / TC-RI-PRICING-BIZ-01) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| 11 | Reshop | Business Rule | one fare family carries one change penalty (#78793) | PASS | ECONOMY SMART: 0; ECONOMY FLEX: 0; FALCON GOLD SMART: 0; FALCON GOLD FLEX: 0 |
| 12 | Reprice | Positive | Reprice 200 (TC-RI-REVIEW-POS-01) | PASS | cid 6dd77f09-a960-426a-9376-a86123fdb335 |
| 13 | Reprice | Response field | repriced flights equal the selected Reshop offer (TC-RI-REVIEW-VAL-01) | PASS | reshop 501@2027-01-20T07:45 / reprice 501@2027-01-20T07:45 |
| 14 | Reprice | Business Rule | repriced totalPayable equals Reshop totalPayable (TC-RI-REVIEW-BND-01) | PASS | reshop 0 / reprice 0 |
| 15 | Reprice | Business Rule | priceDetails reconcile (base+tax=total, taxes sum) (#68700) | PASS | reconciles |
| 16 | Exchange | Positive | Exchange 200 (TC-RI-COMMIT-POS-01) | PASS | cid edc89319-2162-4e52-bc3d-c3e5ad49729f; tickets null-722137051758(Booked) |
| 17 | Exchange | Response field | new ticket numbers returned and different from the original (#68830) | PASS | before 722137051674 / exchange 722137051758 |
| 18 | Exchange | Response field | voidCapability present (#68540) | PASS | voidCapability "VoidNotAllowed" |
| 19 | Exchange | Response field | creationDate and ticketingDate present (#68542) | PASS | creationDate 2026-12-14T00:00:00, ticketingDate 2026-12-14T00:00:00 |
| 20 | Exchange | Business Rule | Exchange priceDetails reconcile (#69242 / #79402) | PASS | base 560 + tax 360 = 920 AED |
| 21 | Exchange | Response field | Exchange selectedOffer flights equal the repriced offer (#80983) | FAIL | reprice 501@2027-01-20T07:45 / exchange 0501@2027-01-20T07:45 |
| 22 | Exchange | Business Rule | Exchange payable equals the repriced payable (#80983) | PASS | reprice 0 / exchange 0 |
| 23 | Exchange | Business Rule | Exchange currency equals booking currency AED (#68543) | PASS | currencies AED |
| 24 | Exchange | Response field | Exchange baggage/priceClass references resolve (#68545) | PASS | 0/1 dangling |
| 25 | Retrieve (post-exchange) | Integration | itinerary shows the new flights (TC-RI-RETRIEVE-INT-01) | PASS | want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 26 | Retrieve (post-exchange) | Integration | ticket count unchanged and tickets are the new ones (TC 79642 / TC-RI-RETRIEVE-INT-01) | PASS | before GF-722137051674(Booked) / after GF-722137051758(Booked) / exchange 722137051758 |
| 27 | Retrieve (post-exchange) | Response field | voidCapability on the reissued booking (#68627) | PASS | voidCapability "VoidNotAllowed" |
| 28 | Retrieve (post-exchange) | Response field | date-time format unchanged by the reissue (#68863) | PASS | before 2027-01-13T07:45:00 / after 2027-01-20T07:45:00 |
| 29 | Retrieve (post-exchange) | Business Rule | Retrieve priceDetails reconcile (TC-RI-PRICING-BIZ-11) | PASS | total 920 AED (before 920 AED) |
| 30 | Reshop | Business Rule | offers[].priceDetails equals the V2 Search price of the same flight/RBD/family (#68757) | FAIL | Reshop priceDetails total 0 AED (base 0, tax 0) vs Search total 920 AED (base 560, tax 360); original booking total 920 AED; modifyPrice.totalPayable 0 |
| 31 | Reshop | Business Rule | taxDifference = new tax - original tax (not the full new tax) (#69241) | PASS | taxDifference 0; Search tax 360 - original tax 360 = 0 |
| 32 | Void | Negative | original (exchanged) ticket cannot be voided after reissue (TC-RI-VOID-NEG-01) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available "" |
| 33 | CancelAfterHold | Negative | CancelAfterHold on a reissued (ticketed) PNR is rejected (TC-RI-VOID-NEG-02) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available |
| 34 | Void | Positive | reissued ticket can be voided the same day (TC-RI-VOID-POS-01 / FLOW-V2-RI-05) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available "" |
| 35 | Retrieve (post-void) | Response field | Retrieve after Void returns the booking with a cancelled/voided state (not a supplier error) (FLOW-V2-RI-05) | PASS | HTTP 200 |
| 36 | Eligibility | Business Rule | voided booking is not changeable (TC-RI-DT-BIZ-10) | FAIL | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1324 | 197d3f9b-bf33-4cd3-982d-c0cde25c820e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4885 | 20179ab2-0a96-4850-833e-e95129722213 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | 7321ea58-d095-4cc9-8741-4986c7c4a299 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37949 | a2b31568-f20c-4327-bb26-a3a2b2302e7a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10094 | 2dbdac0e-823c-4bbe-b79b-ba0bbfc3df4f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8390 | fe14775b-c614-42a1-bb71-64b328c6b30f | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3570 | 197d372b-3a98-4c4a-927f-4b8b12e91051 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9903 | 7dfa17c6-43d4-41b6-92f3-d9ffb13612b3 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7984 | 6dd77f09-a960-426a-9376-a86123fdb335 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32027 | edc89319-2162-4e52-bc3d-c3e5ad49729f | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9225 | 315ac79d-f12f-4289-be8a-05f0e9bb42ca | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 3140 | 16c63381-aa2b-4287-b1f4-ded0de8ef052 | 12_Search_SameDay_Reference_req_res.json |
| 13 | Void_OriginalExchangedTicket | POST api/v2/FlightBooking/Void | 409 | 1230 | c7b1c6ba-032c-47cf-b3a2-9e87665dc36b | 13_Void_OriginalExchangedTicket_req_res.json |
| 14 | CancelAfterHold_OnReissuedPNR | POST api/v2/FlightBooking/CancelAfterHold | 409 | 1134 | 3691d8c9-2615-4940-b9b3-af58cef37173 | 14_CancelAfterHold_OnReissuedPNR_req_res.json |
| 15 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9480 | 6b1e6712-a996-4322-bf43-fc3997d7b730 | 15_Retrieve_BeforeVoid_req_res.json |
| 16 | Void | POST api/v2/FlightBooking/Void | 409 | 805 | 7f220123-f95f-455c-a07b-57ec702bbece | 16_Void_req_res.json |
| 17 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8516 | 63109f7b-69b5-4e63-88ad-45a5db1ecb2f | 17_Retrieve_AfterVoid_req_res.json |
| 18 | Eligibility_AfterVoid | POST api/v2/Reissue/Eligibility | 200 | 4381 | 107154ee-17a9-4c64-a64e-625c0a036ed3 | 18_Eligibility_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QVKWGD / gdsPNR "" (Book, UAE); tickets GF-722137051674(Booked)
- chosen Reshop offer GF501 DXB-BAH 2027-01-20T07:45:00 ECONOMY S ECONOMY SMART; priceDetails 0 AED (base 0, tax 0); modifyPrice base 0, tax 0, penalty 0, payable 0
- cleanup QVKWGD: Void 409 cid 7f220123-f95f-455c-a07b-57ec702bbece ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup QVKWGD: Void 409 cid 63d0ebcc-9316-4578-ae3d-18e1269ae401 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
