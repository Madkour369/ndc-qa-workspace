# AM-SPL-POS-09 - Split one of two adults, then reissue the PARENT PNR; the new PNR is unchanged

- Run: 2026-12-15T14:20:34.536Z -> 2026-12-15T14:22:44.974Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split + Reissue; type: End-to-end
- **Verdict: FAIL**
- parent reissue 200
- PNRs: 9FMARA (STILL ACTIVE), 9FLH3A (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Parent_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | ada82d08-14cb-44fd-8394-1e6e62444688 |
| 2 | Parent_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 89beac16-660a-4104-9af7-23d81b8ec628 |
| 3 | Parent_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | 89beac16-660a-4104-9af7-23d81b8ec628 |
| 4 | Parent_Reshop baseDifference = new base - original base | PASS | new base 8500 - original 7800 = 700; reported 700 | 89beac16-660a-4104-9af7-23d81b8ec628 |
| 5 | Parent_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | 89beac16-660a-4104-9af7-23d81b8ec628 |
| 6 | Parent_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 12f340d2-f3ad-43ba-be90-b68b0c0cf885 |
| 7 | Parent_Reprice: modifyPrice adds up | PASS | totalPayable 2450.8 = base 700 + tax 128.8 + penalty 1622; ADTx1: 2450.8 (pen 1622) | 12f340d2-f3ad-43ba-be90-b68b0c0cf885 |
| 8 | Parent_Reprice amounts = Reshop offer amounts | PASS | Reshop 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Reprice 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | 12f340d2-f3ad-43ba-be90-b68b0c0cf885 |
| 9 | Parent_Exchange on the same PNR, originalPnr null | PASS | pnr 9FMARA (booking 9FMARA); originalPnr  | 604711e6-c17f-4b18-8c86-d525c1ef3439 |
| 10 | Parent_Exchange charges what Reprice quoted | PASS | Reprice payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Exchange payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | 604711e6-c17f-4b18-8c86-d525c1ef3439 |
| 11 | Parent_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 604711e6-c17f-4b18-8c86-d525c1ef3439 |
| 12 | Parent_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 13 | Parent_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16821.6 = base 8500 + tax 6699.6 vs Reprice 15070.8 = base 8500 + tax 6570.8 | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 14 | Parent_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 15 | Parent_Reprice baseDifference = base of the reissued booking - original base | PASS | real 700; Reprice 700 | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 16 | Parent_every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222774(Booked)"} after {"PAX2":"3812408222778(Booked)"} | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 17 | Parent_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-02"] have ["SM471 CAI-JED 2027-02-02T01:25"] | 485564f7-7a2e-4885-a4f5-891412f16616 |
| 18 | reissue of the parent priced for its remaining adult only | PASS | modifyPrice breakdown ["ADTx1"] | 12f340d2-f3ad-43ba-be90-b68b0c0cf885 |
| 19 | split PNR unchanged by the reissue of the parent | PASS | before {"PAX3":"3812408222775(Booked)"} 14370.8 = base 7800 + tax 6570.8 / after {"PAX3":"3812408222775(Booked)"} 14370.8 = base 7800 + tax 6570.8 | f024dabe-37ea-4723-a6cf-69321dedff76 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1616 | f1f0333a-65d1-465a-bc8a-b0ed146ca7de | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 801 | d8136707-6d07-4370-9d33-ee53a86a8917 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 179 | e37b9bbc-fc6c-41a2-b49f-b0fb551954af | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 19802 | 85dfd08d-166e-477e-ba6c-15b7fb9b8f67 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5232 | 1edf0257-6243-46ff-b622-701b829485f8 | 05_Retrieve_req_res.json |
| 6 | Split | POST api/v2/FlightBooking/Split | 200 | 17671 | 6ec99dcd-83ec-4976-8752-316ca5264627 | 06_Split_req_res.json |
| 7 | Retrieve_NewPNR_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4217 | e42bdd7d-a9b9-4212-be50-c07d6c3b2451 | 07_Retrieve_NewPNR_BeforeReissue_req_res.json |
| 8 | Parent_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4937 | 5870c53d-463c-413c-ade2-d5c04af90e6e | 08_Parent_Retrieve_BeforeReissue_req_res.json |
| 9 | Parent_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2697 | ada82d08-14cb-44fd-8394-1e6e62444688 | 09_Parent_Eligibility_req_res.json |
| 10 | Parent_Reshop | POST api/v2/Reissue/Reshop | 200 | 5337 | 89beac16-660a-4104-9af7-23d81b8ec628 | 10_Parent_Reshop_req_res.json |
| 11 | Parent_Reprice | POST api/v2/Reissue/Reprice | 200 | 2320 | 12f340d2-f3ad-43ba-be90-b68b0c0cf885 | 11_Parent_Reprice_req_res.json |
| 12 | Parent_Exchange | POST api/v2/Reissue/Exchange | 200 | 23079 | 604711e6-c17f-4b18-8c86-d525c1ef3439 | 12_Parent_Exchange_req_res.json |
| 13 | Parent_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5630 | 485564f7-7a2e-4885-a4f5-891412f16616 | 13_Parent_Retrieve_AfterExchange_req_res.json |
| 14 | Parent_Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 1491 | bde4aae7-d4b6-4395-9e88-65fd6433cbc1 | 14_Parent_Search_NewItinerary_Reference_req_res.json |
| 15 | Retrieve_NewPNR_AfterParentReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4152 | f024dabe-37ea-4723-a6cf-69321dedff76 | 15_Retrieve_NewPNR_AfterParentReissue_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMARA gdsPNR 9FMRCT; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222774(Booked)","PAX3":"3812408222775(Booked)"}
- Split: new PNR 9FLH3A gdsPNR 9FLC38; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222775(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- Parent_Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-02T01:25:00 family SPECIALEU rbd K; priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- Parent_Reprice priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- Parent_Exchange pnr 9FMARA originalPnr  voidCapability None; priceDetails 16821.6 = base 8500 + tax 6699.6; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8); tickets {"PAX2":"3812408222778(Booked)"}
- Parent_tax/base difference original -> reissued booking: base 700, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 14370.8 = base 7800 + tax 6570.8 -> reissued 16821.6 = base 8500 + tax 6699.6
- Parent_voidCapability after Exchange: None; isSplitPnrSupported false
- Parent_V2 Search for the same flight/family: not found vs reissued booking 16821.6 = base 8500 + tax 6699.6
- cleanup 9FMARA: Void 409 cid a9c841fa-232a-4fa1-b37f-47d35491b1fb NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222778(Booked) => STILL ACTIVE
- cleanup 9FLH3A: Void 200 cid feb02dce-b846-4919-83fd-48cf2b3d31f0 ; after: Retrieve 409 => VOIDED/CANCELLED
