# AM-SPL-POS-08 - Split one of two adults, then reissue the NEW PNR to a new date (Eligibility -> Reshop -> Reprice -> Exchange); the parent is unchanged

- Run: 2026-12-15T14:17:23.009Z -> 2026-12-15T14:19:50.830Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split + Reissue; type: End-to-end
- **Verdict: FAIL**
- child reissue 200
- PNRs: 9FLZOD (voided/cancelled), 9FLYO9 (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | New_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 40077cf6-a26b-47fa-9180-ce39a29a8e00 |
| 2 | New_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 08bbd7b5-eeb2-4442-92e6-fc3ea7170668 |
| 3 | New_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | 08bbd7b5-eeb2-4442-92e6-fc3ea7170668 |
| 4 | New_Reshop baseDifference = new base - original base | PASS | new base 8500 - original 8500 = 0; reported 0 | 08bbd7b5-eeb2-4442-92e6-fc3ea7170668 |
| 5 | New_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | 08bbd7b5-eeb2-4442-92e6-fc3ea7170668 |
| 6 | New_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | cda42390-96d6-4a24-bea9-a95df07c62e6 |
| 7 | New_Reprice: modifyPrice adds up | PASS | totalPayable 1750.8 = base 0 + tax 128.8 + penalty 1622; ADTx1: 1750.8 (pen 1622) | cda42390-96d6-4a24-bea9-a95df07c62e6 |
| 8 | New_Reprice amounts = Reshop offer amounts | PASS | Reshop 15070.8 = base 8500 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Reprice 15070.8 = base 8500 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | cda42390-96d6-4a24-bea9-a95df07c62e6 |
| 9 | New_Exchange on the same PNR, originalPnr null | PASS | pnr 9FLYO9 (booking 9FLYO9); originalPnr  | da01583b-07fd-4fb6-9357-9b4ce6e79782 |
| 10 | New_Exchange charges what Reprice quoted | PASS | Reprice payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Exchange payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | da01583b-07fd-4fb6-9357-9b4ce6e79782 |
| 11 | New_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | da01583b-07fd-4fb6-9357-9b4ce6e79782 |
| 12 | New_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 13 | New_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16821.6 = base 8500 + tax 6699.6 vs Reprice 15070.8 = base 8500 + tax 6570.8 | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 14 | New_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 15 | New_Reprice baseDifference = base of the reissued booking - original base | PASS | real 0; Reprice 0 | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 16 | New_every passenger has a new ticket number after the Exchange | PASS | before {"PAX3":"3812408222766(Booked)"} after {"PAX3":"3812408222767(Booked)"} | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 17 | New_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-10"] have ["SM471 CAI-JED 2027-02-10T01:25"] | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec |
| 18 | reissue of the new PNR priced for its 1 adult only | PASS | modifyPrice breakdown ["ADTx1"] | cda42390-96d6-4a24-bea9-a95df07c62e6 |
| 19 | parent unchanged by the reissue of the new PNR (passenger, ticket, flight, price) | PASS | before {"PAX2":"3812408222765(Booked)"} 15070.8 = base 8500 + tax 6570.8 / after {"PAX2":"3812408222765(Booked)"} 15070.8 = base 8500 + tax 6570.8 | 07c5e22f-71cf-4c86-9d35-5b5fddee9985 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1895 | c86369b4-7981-4255-a961-be5579639506 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1013 | 95f13bfa-3ec6-4d7c-876d-f4bc49c72492 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 141 | 2473bb0e-125a-4ae3-a6c7-753bc5760956 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17485 | 5f3f01c5-9352-4108-afbe-804a9b6d86f7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5272 | 6b9f0fc9-e581-48ba-8fab-6ec278ce6398 | 05_Retrieve_req_res.json |
| 6 | Split | POST api/v2/FlightBooking/Split | 200 | 19041 | 0daa3e8c-1112-40f6-b8da-6f4076ed4fda | 06_Split_req_res.json |
| 7 | Retrieve_Parent_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4294 | 7b464b26-9f83-4655-8906-f6d9c68a40a1 | 07_Retrieve_Parent_BeforeReissue_req_res.json |
| 8 | New_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4492 | dae06766-5401-4768-8f9d-288f75d42cd7 | 08_New_Retrieve_BeforeReissue_req_res.json |
| 9 | New_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2905 | 40077cf6-a26b-47fa-9180-ce39a29a8e00 | 09_New_Eligibility_req_res.json |
| 10 | New_Reshop | POST api/v2/Reissue/Reshop | 200 | 5128 | 08bbd7b5-eeb2-4442-92e6-fc3ea7170668 | 10_New_Reshop_req_res.json |
| 11 | New_Reprice | POST api/v2/Reissue/Reprice | 200 | 1898 | cda42390-96d6-4a24-bea9-a95df07c62e6 | 11_New_Reprice_req_res.json |
| 12 | New_Exchange | POST api/v2/Reissue/Exchange | 200 | 23628 | da01583b-07fd-4fb6-9357-9b4ce6e79782 | 12_New_Exchange_req_res.json |
| 13 | New_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5348 | cb7d297c-4b42-4a35-8dab-20ea5f8fb0ec | 13_New_Retrieve_AfterExchange_req_res.json |
| 14 | New_Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 3191 | 1d3b371a-bdf1-40b0-a787-aef4de189e00 | 14_New_Search_NewItinerary_Reference_req_res.json |
| 15 | Retrieve_Parent_AfterChildReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4078 | 07c5e22f-71cf-4c86-9d35-5b5fddee9985 | 15_Retrieve_Parent_AfterChildReissue_req_res.json |
| 16 | New_PostExchange_Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 4834 | fd79fe54-090f-4b48-b4d5-4b3fbb94cd54 | 16_New_PostExchange_Retrieve_BeforeVoid_req_res.json |
| 17 | New_PostExchange_Void | POST api/v2/FlightBooking/Void | 409 | 5028 | 739c89dc-2aa1-4c4a-a5b8-d6b358bb029b | 17_New_PostExchange_Void_req_res.json |
| 18 | New_PostExchange_Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 5092 | ca47df00-9e0d-4346-8280-2e7f06943c44 | 18_New_PostExchange_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FLZOD gdsPNR 9FMDMG; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222765(Booked)","PAX3":"3812408222766(Booked)"}
- Split: new PNR 9FLYO9 gdsPNR 9FMEAD; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222766(Booked)"}; price 15070.8 = base 8500 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- New_Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-10T01:25:00 family SPECIALEU rbd K; priceDetails 15070.8 = base 8500 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- New_Reprice priceDetails 15070.8 = base 8500 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- New_Exchange pnr 9FLYO9 originalPnr  voidCapability None; priceDetails 16821.6 = base 8500 + tax 6699.6; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8); tickets {"PAX3":"3812408222767(Booked)"}
- New_tax/base difference original -> reissued booking: base 0, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 15070.8 = base 8500 + tax 6570.8 -> reissued 16821.6 = base 8500 + tax 6699.6
- New_voidCapability after Exchange: None; isSplitPnrSupported false
- New_V2 Search for the same flight/family: not found vs reissued booking 16821.6 = base 8500 + tax 6699.6
- void after reissue of the split PNR: voidCapability None; Void HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL
- cleanup 9FLZOD: Void 200 cid 5c0afc6d-e565-41d5-ad8a-4ee21c52de09 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FLYO9: Void 409 cid 6bca5b1b-d154-4a3e-b9ed-e8d38b9856de NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222767(Booked) => STILL ACTIVE
