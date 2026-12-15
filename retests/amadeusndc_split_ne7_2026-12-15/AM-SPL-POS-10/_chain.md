# AM-SPL-POS-10 - Split, then reissue the parent and the new PNR to two different dates

- Run: 2026-12-15T14:11:56.394Z -> 2026-12-15T14:14:44.294Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split + Reissue; type: End-to-end
- **Verdict: FAIL**
- 200/200
- PNRs: 9FLOUK (STILL ACTIVE), 9FLG9X (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | New_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 955efb8e-9397-4574-bd0f-ad2203ff7a19 |
| 2 | New_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 4686e6c4-9c6f-4f20-bf45-794af5836142 |
| 3 | New_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | 4686e6c4-9c6f-4f20-bf45-794af5836142 |
| 4 | New_Reshop baseDifference = new base - original base | PASS | new base 7800 - original 3300 = 4500; reported 4500 | 4686e6c4-9c6f-4f20-bf45-794af5836142 |
| 5 | New_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | 4686e6c4-9c6f-4f20-bf45-794af5836142 |
| 6 | New_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 1db60c8c-8b02-487c-a363-55e12cadb1e3 |
| 7 | New_Reprice: modifyPrice adds up | PASS | totalPayable 6790.8 = base 4500 + tax 128.8 + penalty 2162; ADTx1: 6790.8 (pen 2162) | 1db60c8c-8b02-487c-a363-55e12cadb1e3 |
| 8 | New_Reprice amounts = Reshop offer amounts | PASS | Reshop 14370.8 = base 7800 + tax 6570.8, payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) / Reprice 14370.8 = base 7800 + tax 6570.8, payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) | 1db60c8c-8b02-487c-a363-55e12cadb1e3 |
| 9 | New_Exchange on the same PNR, originalPnr null | PASS | pnr 9FLG9X (booking 9FLG9X); originalPnr  | 3ba4ff8c-edb8-4e91-b79f-11286989c21b |
| 10 | New_Exchange charges what Reprice quoted | PASS | Reprice payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) / Exchange payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) | 3ba4ff8c-edb8-4e91-b79f-11286989c21b |
| 11 | New_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 3ba4ff8c-edb8-4e91-b79f-11286989c21b |
| 12 | New_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 13 | New_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16661.6 = base 7800 + tax 6699.6 vs Reprice 14370.8 = base 7800 + tax 6570.8 | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 14 | New_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 15 | New_Reprice baseDifference = base of the reissued booking - original base | PASS | real 4500; Reprice 4500 | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 16 | New_every passenger has a new ticket number after the Exchange | PASS | before {"PAX3":"3812408222732(Booked)"} after {"PAX3":"3812408222740(Booked)"} | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 17 | New_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-01-24"] have ["SM471 CAI-JED 2027-01-24T02:25"] | b8367d82-4ace-4050-b3cd-062e06e84484 |
| 18 | Parent_Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 9dbd85ee-5501-41c6-8a35-0ec40ef28584 |
| 19 | Parent_Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 2777ab32-2aaa-4856-9fcd-f7f6042970eb |
| 20 | Parent_Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | 2777ab32-2aaa-4856-9fcd-f7f6042970eb |
| 21 | Parent_Reshop baseDifference = new base - original base | PASS | new base 7800 - original 3300 = 4500; reported 4500 | 2777ab32-2aaa-4856-9fcd-f7f6042970eb |
| 22 | Parent_Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | 2777ab32-2aaa-4856-9fcd-f7f6042970eb |
| 23 | Parent_Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 1bed37b6-75b8-4b5e-afa9-2275d0ffddf5 |
| 24 | Parent_Reprice: modifyPrice adds up | PASS | totalPayable 6790.8 = base 4500 + tax 128.8 + penalty 2162; ADTx1: 6790.8 (pen 2162) | 1bed37b6-75b8-4b5e-afa9-2275d0ffddf5 |
| 25 | Parent_Reprice amounts = Reshop offer amounts | PASS | Reshop 14370.8 = base 7800 + tax 6570.8, payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) / Reprice 14370.8 = base 7800 + tax 6570.8, payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) | 1bed37b6-75b8-4b5e-afa9-2275d0ffddf5 |
| 26 | Parent_Exchange on the same PNR, originalPnr null | PASS | pnr 9FLOUK (booking 9FLOUK); originalPnr  | bfacaad6-b167-4d9d-86ae-689cddfb90ec |
| 27 | Parent_Exchange charges what Reprice quoted | PASS | Reprice payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) / Exchange payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8) | bfacaad6-b167-4d9d-86ae-689cddfb90ec |
| 28 | Parent_Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | bfacaad6-b167-4d9d-86ae-689cddfb90ec |
| 29 | Parent_Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 30 | Parent_post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16661.6 = base 7800 + tax 6699.6 vs Reprice 14370.8 = base 7800 + tax 6570.8 | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 31 | Parent_Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 32 | Parent_Reprice baseDifference = base of the reissued booking - original base | PASS | real 4500; Reprice 4500 | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 33 | Parent_every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222731(Booked)"} after {"PAX2":"3812408222752(Booked)"} | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 34 | Parent_post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-01-25"] have ["SM475 CAI-JED 2027-01-25T06:05"] | fae539d6-ecdf-4a80-bb16-8cc557ab237c |
| 35 | both PNRs reissued independently to their own dates | PASS | new ["SM471 CAI-JED 2027-01-24T02:25"]; parent ["SM475 CAI-JED 2027-01-25T06:05"] | bfacaad6-b167-4d9d-86ae-689cddfb90ec |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1739 | 1d2f3375-3098-4817-bde7-163191363748 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 704 | 6a5d62fb-ee56-428b-844f-cd506bf9dd4b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 131 | ffcfb65e-1aed-4509-81a3-9757c6bd9729 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 19414 | d421603b-a5f0-49d1-81ef-214f9678c962 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6810 | 5a85cd3d-ac9f-4d5b-a48f-1dcf7d7f5a97 | 05_Retrieve_req_res.json |
| 6 | Split | POST api/v2/FlightBooking/Split | 200 | 19799 | 4293c036-9556-4866-9d1c-8394be2d25b8 | 06_Split_req_res.json |
| 7 | New_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 7100 | ea35af42-17c4-46d6-b254-da3dac4c4cea | 07_New_Retrieve_BeforeReissue_req_res.json |
| 8 | New_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2725 | 955efb8e-9397-4574-bd0f-ad2203ff7a19 | 08_New_Eligibility_req_res.json |
| 9 | New_Reshop | POST api/v2/Reissue/Reshop | 200 | 5660 | 4686e6c4-9c6f-4f20-bf45-794af5836142 | 09_New_Reshop_req_res.json |
| 10 | New_Reprice | POST api/v2/Reissue/Reprice | 200 | 2706 | 1db60c8c-8b02-487c-a363-55e12cadb1e3 | 10_New_Reprice_req_res.json |
| 11 | New_Exchange | POST api/v2/Reissue/Exchange | 200 | 23319 | 3ba4ff8c-edb8-4e91-b79f-11286989c21b | 11_New_Exchange_req_res.json |
| 12 | New_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 4894 | b8367d82-4ace-4050-b3cd-062e06e84484 | 12_New_Retrieve_AfterExchange_req_res.json |
| 13 | Parent_Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4758 | faacf1db-fe57-4d7f-8e1a-16b0a15d62bf | 13_Parent_Retrieve_BeforeReissue_req_res.json |
| 14 | Parent_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2687 | 9dbd85ee-5501-41c6-8a35-0ec40ef28584 | 14_Parent_Eligibility_req_res.json |
| 15 | Parent_Reshop | POST api/v2/Reissue/Reshop | 200 | 5048 | 2777ab32-2aaa-4856-9fcd-f7f6042970eb | 15_Parent_Reshop_req_res.json |
| 16 | Parent_Reprice | POST api/v2/Reissue/Reprice | 200 | 2006 | 1bed37b6-75b8-4b5e-afa9-2275d0ffddf5 | 16_Parent_Reprice_req_res.json |
| 17 | Parent_Exchange | POST api/v2/Reissue/Exchange | 200 | 22559 | bfacaad6-b167-4d9d-86ae-689cddfb90ec | 17_Parent_Exchange_req_res.json |
| 18 | Parent_Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5105 | fae539d6-ecdf-4a80-bb16-8cc557ab237c | 18_Parent_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 19741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-17T02:25:00
- PNR 9FLOUK gdsPNR 9FLTPY; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222731(Booked)","PAX3":"3812408222732(Booked)"}
- Split: new PNR 9FLG9X gdsPNR 9FLJZ7; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222732(Booked)"}; price 9870.8 = base 3300 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- New_Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-01-24T02:25:00 family SPECIALEU rbd V; priceDetails 14370.8 = base 7800 + tax 6570.8; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8)
- New_Reprice priceDetails 14370.8 = base 7800 + tax 6570.8; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8)
- New_Exchange pnr 9FLG9X originalPnr  voidCapability None; priceDetails 16661.6 = base 7800 + tax 6699.6; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8); tickets {"PAX3":"3812408222740(Booked)"}
- New_tax/base difference original -> reissued booking: base 4500, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 9870.8 = base 3300 + tax 6570.8 -> reissued 16661.6 = base 7800 + tax 6699.6
- New_voidCapability after Exchange: None; isSplitPnrSupported false
- Parent_Reshop 24 offers (24 SM); chosen SM475 CAI-JED 2027-01-25T06:05:00 family SPECIALEU rbd V; priceDetails 14370.8 = base 7800 + tax 6570.8; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8)
- Parent_Reprice priceDetails 14370.8 = base 7800 + tax 6570.8; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8)
- Parent_Exchange pnr 9FLOUK originalPnr  voidCapability None; priceDetails 16661.6 = base 7800 + tax 6699.6; payable 6790.8 (base 4500, tax 128.8, penalty 2162, withoutPenalty 4628.8); tickets {"PAX2":"3812408222752(Booked)"}
- Parent_tax/base difference original -> reissued booking: base 4500, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 9870.8 = base 3300 + tax 6570.8 -> reissued 16661.6 = base 7800 + tax 6699.6
- Parent_voidCapability after Exchange: None; isSplitPnrSupported false
- cleanup 9FLOUK: Void 409 cid 80db1063-5f5f-45af-9320-8e2552d60b27 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222752(Booked) => STILL ACTIVE
- cleanup 9FLG9X: Void 409 cid ca1463f9-2d0f-4dae-8401-b3520759e697 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222740(Booked) => STILL ACTIVE
