# AM-RI-07 - Second reissue of an already reissued booking

- Run: 2026-12-15T14:38:56.213Z -> 2026-12-15T14:41:07.495Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue repeated; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 2450.8
- PNRs: 9FPEN4 (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 10f5a6e8-1034-4f78-85e2-1a7c0a263838 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 5453f158-63b4-4850-826a-2e57f4776631 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | 5453f158-63b4-4850-826a-2e57f4776631 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 8500 - original 7800 = 700; reported 700 | 5453f158-63b4-4850-826a-2e57f4776631 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | 5453f158-63b4-4850-826a-2e57f4776631 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 8d0d6ee1-61a9-4d85-bc5a-6acb0377293a |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 2450.8 = base 700 + tax 128.8 + penalty 1622; ADTx1: 2450.8 (pen 1622) | 8d0d6ee1-61a9-4d85-bc5a-6acb0377293a |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Reprice 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | 8d0d6ee1-61a9-4d85-bc5a-6acb0377293a |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FPEN4 (booking 9FPEN4); originalPnr  | 9a47c4d8-16df-4a57-a04a-f8a64a8372f4 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Exchange payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | 9a47c4d8-16df-4a57-a04a-f8a64a8372f4 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 9a47c4d8-16df-4a57-a04a-f8a64a8372f4 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16821.6 = base 8500 + tax 6699.6 vs Reprice 15070.8 = base 8500 + tax 6570.8 | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 700; Reprice 700 | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222841(Booked)"} after {"PAX2":"3812408222842(Booked)"} | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-02"] have ["SM471 CAI-JED 2027-02-02T01:25"] | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 |
| 18 | Second_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | b372fdb7-fdcd-45eb-b029-cd990f4bfe67 |
| 19 | Second_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | bc8b19dc-61de-4b47-ab16-7069023da721 |
| 20 | Second_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | bc8b19dc-61de-4b47-ab16-7069023da721 |
| 21 | Second_Reshop baseDifference = new base - original base | PASS | new base 8500 - original 8500 = 0; reported 0 | bc8b19dc-61de-4b47-ab16-7069023da721 |
| 22 | Second_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6699.6 = -128.8; reported 128.8 | bc8b19dc-61de-4b47-ab16-7069023da721 |
| 23 | Second_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6828.4 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6828.4 != paxTotalTaxAmount 6570.8 | 7d7c2b79-9157-4085-90d1-ab44fd54e211 |
| 24 | Second_Reprice: modifyPrice adds up | PASS | totalPayable 1750.8 = base 0 + tax 128.8 + penalty 1622; ADTx1: 1750.8 (pen 1622) | 7d7c2b79-9157-4085-90d1-ab44fd54e211 |
| 25 | Second_Reprice amounts = Reshop offer amounts | PASS | Reshop 15070.8 = base 8500 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Reprice 15070.8 = base 8500 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | 7d7c2b79-9157-4085-90d1-ab44fd54e211 |
| 26 | Second_Exchange on the same PNR, originalPnr null | PASS | pnr 9FPEN4 (booking 9FPEN4); originalPnr  | ba571ea4-f3a2-4332-a64e-c174ba4c0105 |
| 27 | Second_Exchange charges what Reprice quoted | PASS | Reprice payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Exchange payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | ba571ea4-f3a2-4332-a64e-c174ba4c0105 |
| 28 | Second_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16950.4 = base 8500 + tax 6828.4; 1 passenger entries add up; tax codes 13 | ba571ea4-f3a2-4332-a64e-c174ba4c0105 |
| 29 | Second_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16950.4 = base 8500 + tax 6828.4; 1 passenger entries add up; tax codes 13 | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 30 | Second_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16950.4 = base 8500 + tax 6828.4 vs Reprice 15070.8 = base 8500 + tax 6570.8 | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 31 | Second_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 32 | Second_Reprice baseDifference = base of the reissued booking - original base | PASS | real 0; Reprice 0 | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 33 | Second_every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222842(Booked)"} after {"PAX2":"3812408222844(Booked)"} | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 34 | Second_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-05"] have ["SM475 CAI-JED 2027-02-05T06:05"] | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 |
| 35 | second reissue priced against the first reissue's fare | PASS | second new base 8500 - first reissued base 8500; reported 0 | bc8b19dc-61de-4b47-ab16-7069023da721 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3111 | 7d40daf9-fbda-49f1-ad40-554805db445b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1003 | 62ce46ac-eb2b-42be-8bdf-962ea8171e30 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 131 | 1c3325bc-a746-44a9-bda7-cefc8b4f6f8b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 16860 | dc14a772-4911-431a-90d8-cbf0cbf4d655 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4718 | f29b1af8-585f-4013-a345-82f5d025667c | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4261 | 7c9a3594-464b-4177-98bb-64f53e37542c | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2271 | 10f5a6e8-1034-4f78-85e2-1a7c0a263838 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5096 | 5453f158-63b4-4850-826a-2e57f4776631 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 1988 | 8d0d6ee1-61a9-4d85-bc5a-6acb0377293a | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 22163 | 9a47c4d8-16df-4a57-a04a-f8a64a8372f4 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5415 | 9b2f8b33-b5e6-4720-af5e-eb69061fce30 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 4435 | f1965a0c-6a99-48b5-a2f2-d94c0a5e0eb7 | 12_Search_NewItinerary_Reference_req_res.json |
| 13 | Second_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 5381 | d8509370-d0bf-4743-a9f4-a1f70a8f2634 | 13_Second_Retrieve_BeforeReissue_req_res.json |
| 14 | Second_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2670 | b372fdb7-fdcd-45eb-b029-cd990f4bfe67 | 14_Second_Eligibility_req_res.json |
| 15 | Second_Reshop | POST api/v2/Reissue/Reshop | 200 | 6325 | bc8b19dc-61de-4b47-ab16-7069023da721 | 15_Second_Reshop_req_res.json |
| 16 | Second_Reprice | POST api/v2/Reissue/Reprice | 200 | 2304 | 7d7c2b79-9157-4085-90d1-ab44fd54e211 | 16_Second_Reprice_req_res.json |
| 17 | Second_Exchange | POST api/v2/Reissue/Exchange | 200 | 22624 | ba571ea4-f3a2-4332-a64e-c174ba4c0105 | 17_Second_Exchange_req_res.json |
| 18 | Second_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5066 | 69f34b90-c1a2-4fd2-a7a8-8f7fa78b9bf9 | 18_Second_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FPEN4 gdsPNR 9FOSH9; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222841(Booked)"}
- Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-02T01:25:00 family SPECIALEU rbd K; priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- Reprice priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- Exchange pnr 9FPEN4 originalPnr  voidCapability None; priceDetails 16821.6 = base 8500 + tax 6699.6; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8); tickets {"PAX2":"3812408222842(Booked)"}
- tax/base difference original -> reissued booking: base 700, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 14370.8 = base 7800 + tax 6570.8 -> reissued 16821.6 = base 8500 + tax 6699.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 16821.6 = base 8500 + tax 6699.6
- Second_Reshop 26 offers (26 SM); chosen SM475 CAI-JED 2027-02-05T06:05:00 family SPECIALEU rbd K; priceDetails 15070.8 = base 8500 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- Second_Reprice priceDetails 15070.8 = base 8500 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- Second_Exchange pnr 9FPEN4 originalPnr  voidCapability None; priceDetails 16950.4 = base 8500 + tax 6828.4; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8); tickets {"PAX2":"3812408222844(Booked)"}
- Second_tax/base difference original -> reissued booking: base 0, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 16821.6 = base 8500 + tax 6699.6 -> reissued 16950.4 = base 8500 + tax 6828.4
- Second_voidCapability after Exchange: None; isSplitPnrSupported false
- cleanup 9FPEN4: Void 409 cid a3ed7dbe-7ef5-41f4-8ae0-96dcbbd07069 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222844(Booked) => STILL ACTIVE
