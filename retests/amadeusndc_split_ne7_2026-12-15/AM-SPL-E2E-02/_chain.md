# AM-SPL-E2E-02 - Void after a reissue of a split PNR follows voidCapability

- Run: 2026-12-15T14:35:23.980Z -> 2026-12-15T14:37:51.667Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Void after split reissue; type: End-to-end
- **Verdict: FAIL**
- voidCapability None; Void 409
- PNRs: 9FPAFN (voided/cancelled), 9FPGXA (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | New_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | bdef84df-5112-4760-9ed4-9f72662b5564 |
| 2 | New_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | d7c7f66a-488d-4a03-afad-6f44801ae9c5 |
| 3 | New_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | d7c7f66a-488d-4a03-afad-6f44801ae9c5 |
| 4 | New_Reshop baseDifference = new base - original base | PASS | new base 8500 - original 7800 = 700; reported 700 | d7c7f66a-488d-4a03-afad-6f44801ae9c5 |
| 5 | New_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | d7c7f66a-488d-4a03-afad-6f44801ae9c5 |
| 6 | New_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | afecd14c-6d8e-4f27-97e3-6d3ebf2eb028 |
| 7 | New_Reprice: modifyPrice adds up | PASS | totalPayable 2450.8 = base 700 + tax 128.8 + penalty 1622; ADTx1: 2450.8 (pen 1622) | afecd14c-6d8e-4f27-97e3-6d3ebf2eb028 |
| 8 | New_Reprice amounts = Reshop offer amounts | PASS | Reshop 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Reprice 15070.8 = base 8500 + tax 6570.8, payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | afecd14c-6d8e-4f27-97e3-6d3ebf2eb028 |
| 9 | New_Exchange on the same PNR, originalPnr null | PASS | pnr 9FPGXA (booking 9FPGXA); originalPnr  | e5efdee9-d050-4547-b741-7075e483e3f0 |
| 10 | New_Exchange charges what Reprice quoted | PASS | Reprice payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / Exchange payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | e5efdee9-d050-4547-b741-7075e483e3f0 |
| 11 | New_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | e5efdee9-d050-4547-b741-7075e483e3f0 |
| 12 | New_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16821.6 = base 8500 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 13 | New_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16821.6 = base 8500 + tax 6699.6 vs Reprice 15070.8 = base 8500 + tax 6570.8 | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 14 | New_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 15 | New_Reprice baseDifference = base of the reissued booking - original base | PASS | real 700; Reprice 700 | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 16 | New_every passenger has a new ticket number after the Exchange | PASS | before {"PAX3":"3812408222834(Booked)"} after {"PAX3":"3812408222836(Booked)"} | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 17 | New_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-02"] have ["SM471 CAI-JED 2027-02-02T01:25"] | 9727ee38-3f39-41ba-b8db-0c2660c57f6c |
| 18 | Void after the reissue of a split PNR matches voidCapability | PASS | voidCapability None; Void HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR / 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL | af1945ba-adf9-4182-9133-a6a1f5d08ccf |
| 19 | Void error carries no raw supplier payload | PASS | clean | af1945ba-adf9-4182-9133-a6a1f5d08ccf |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2169 | 9975e5c5-77d7-483c-bd45-94340ede5e7b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1219 | c6eddef4-563a-4b38-9f73-4d78cc323aae | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | dd66f8a8-d140-4f35-9ad0-cd8bd5faf9b3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23644 | 03ac47a1-65b7-44b5-96f2-5087f599343a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6598 | 55a8148c-4c5e-4e9b-86d2-2cb15867eca2 | 05_Retrieve_req_res.json |
| 6 | Split | POST api/v2/FlightBooking/Split | 200 | 17508 | 11cc5b55-5f27-4ef3-8dd2-b93f8e04953e | 06_Split_req_res.json |
| 7 | New_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4735 | a804c311-0f7d-42f3-8828-18624376f7ba | 07_New_Retrieve_BeforeReissue_req_res.json |
| 8 | New_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2627 | bdef84df-5112-4760-9ed4-9f72662b5564 | 08_New_Eligibility_req_res.json |
| 9 | New_Reshop | POST api/v2/Reissue/Reshop | 200 | 5440 | d7c7f66a-488d-4a03-afad-6f44801ae9c5 | 09_New_Reshop_req_res.json |
| 10 | New_Reprice | POST api/v2/Reissue/Reprice | 200 | 1989 | afecd14c-6d8e-4f27-97e3-6d3ebf2eb028 | 10_New_Reprice_req_res.json |
| 11 | New_Exchange | POST api/v2/Reissue/Exchange | 200 | 23240 | e5efdee9-d050-4547-b741-7075e483e3f0 | 11_New_Exchange_req_res.json |
| 12 | New_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5297 | 9727ee38-3f39-41ba-b8db-0c2660c57f6c | 12_New_Retrieve_AfterExchange_req_res.json |
| 13 | New_PostExchange_Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 5652 | b715de9f-7c26-4e2b-be93-5c571d16cc16 | 13_New_PostExchange_Retrieve_BeforeVoid_req_res.json |
| 14 | New_PostExchange_Void | POST api/v2/FlightBooking/Void | 409 | 5476 | af1945ba-adf9-4182-9133-a6a1f5d08ccf | 14_New_PostExchange_Void_req_res.json |
| 15 | New_PostExchange_Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 5319 | c4757c64-1582-44ef-b351-e65af16e7351 | 15_New_PostExchange_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FPAFN gdsPNR 9FOZLJ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222833(Booked)","PAX3":"3812408222834(Booked)"}
- Split: new PNR 9FPGXA gdsPNR 9FPE7Y; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222834(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- New_Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-02T01:25:00 family SPECIALEU rbd K; priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- New_Reprice priceDetails 15070.8 = base 8500 + tax 6570.8; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8)
- New_Exchange pnr 9FPGXA originalPnr  voidCapability None; priceDetails 16821.6 = base 8500 + tax 6699.6; payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8); tickets {"PAX3":"3812408222836(Booked)"}
- New_tax/base difference original -> reissued booking: base 700, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 14370.8 = base 7800 + tax 6570.8 -> reissued 16821.6 = base 8500 + tax 6699.6
- New_voidCapability after Exchange: None; isSplitPnrSupported false
- cleanup 9FPAFN: Void 200 cid 36e54e04-4d25-4c47-bc49-a53801cc08e7 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FPGXA: Void 409 cid 2582ffc1-1c0d-4926-a5e1-011f94330cf2 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222836(Booked) => STILL ACTIVE
