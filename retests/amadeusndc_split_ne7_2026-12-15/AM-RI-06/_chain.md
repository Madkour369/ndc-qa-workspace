# AM-RI-06 - Round-trip booking: change only the return date

- Run: 2026-12-15T14:43:15.708Z -> 2026-12-15T14:44:45.489Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue partial journey; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 4783.8
- PNRs: 9FOZGW (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | f1d721bb-6b09-4415-9a92-3699faca3663 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 13378.8; ADT: taxesAndFees [] while paxTotalTaxAmount 13378.8 | d8cbd3b2-6f55-4744-9415-54c3d608cfb2 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 244.8 | d8cbd3b2-6f55-4744-9415-54c3d608cfb2 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 14167 - original 11250 = 2917; reported 2917 | d8cbd3b2-6f55-4744-9415-54c3d608cfb2 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 13378.8 - original 13378.8 = 0; reported 244.8 | d8cbd3b2-6f55-4744-9415-54c3d608cfb2 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 13623.6 != totalTaxAmount 13378.8; ADT: sum(taxesAndFees) 13623.6 != paxTotalTaxAmount 13378.8 | 34aca09f-d234-4234-971f-16efc1db46bc |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 4783.8 = base 2917 + tax 244.8 + penalty 1622; ADTx1: 4783.8 (pen 1622) | 34aca09f-d234-4234-971f-16efc1db46bc |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 27545.8 = base 14167 + tax 13378.8, payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8) / Reprice 27545.8 = base 14167 + tax 13378.8, payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8) | 34aca09f-d234-4234-971f-16efc1db46bc |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FOZGW (booking 9FOZGW); originalPnr  | e3c7bda3-6951-4a80-af2e-315d15e95fa1 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8) / Exchange payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8) | e3c7bda3-6951-4a80-af2e-315d15e95fa1 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 29412.6 = base 14167 + tax 13623.6; 1 passenger entries add up; tax codes 15 | e3c7bda3-6951-4a80-af2e-315d15e95fa1 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 29412.6 = base 14167 + tax 13623.6; 1 passenger entries add up; tax codes 15 | 83c0e986-a382-4d80-ac81-179a89b134f5 |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 29412.6 = base 14167 + tax 13623.6 vs Reprice 27545.8 = base 14167 + tax 13378.8 | 83c0e986-a382-4d80-ac81-179a89b134f5 |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 244.8 (per code {"E3":232,"Q7":2,"XL":10.8}); Reprice 244.8 | 83c0e986-a382-4d80-ac81-179a89b134f5 |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 2917; Reprice 2917 | 83c0e986-a382-4d80-ac81-179a89b134f5 |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222854(Booked)"} after {"PAX2":"3812408222856(Booked)"} | 83c0e986-a382-4d80-ac81-179a89b134f5 |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-09","JED-CAI 2027-02-19"] have ["SM471 CAI-JED 2027-02-09T01:25","SM480 JED-CAI 2027-02-19T02:45"] | 83c0e986-a382-4d80-ac81-179a89b134f5 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3888 | 853ed1a8-a123-49e6-bacd-5c1f055ce98f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 916 | b1ccf2ba-c59b-48c5-a16f-3fe013dc61b5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | 9c4bc138-3f97-48d6-b6be-f61dcc35a353 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 19012 | 1a7a8f14-b6a5-44dc-856e-1f870b921d06 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6162 | be2caea3-423b-4bbd-afa1-e5fe8ab502c6 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4110 | f172d445-f546-4b65-8809-93ffdd8c7948 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2328 | f1d721bb-6b09-4415-9a92-3699faca3663 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5865 | d8cbd3b2-6f55-4744-9415-54c3d608cfb2 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2154 | 34aca09f-d234-4234-971f-16efc1db46bc | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 22352 | e3c7bda3-6951-4a80-af2e-315d15e95fa1 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5021 | 83c0e986-a382-4d80-ac81-179a89b134f5 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 2491 | cdd6a373-5b41-470f-af32-b73040da4dc1 | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 24628.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00 | SM480 JED-CAI 2027-02-15T01:55:00
- PNR 9FOZGW gdsPNR 9FPZ56; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222854(Booked)"}
- Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-09T01:25:00 | SM480 JED-CAI 2027-02-19T02:45:00 family SPECIALEU rbd K; priceDetails 27545.8 = base 14167 + tax 13378.8; payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8)
- Reprice priceDetails 27545.8 = base 14167 + tax 13378.8; payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8)
- Exchange pnr 9FOZGW originalPnr  voidCapability None; priceDetails 29412.6 = base 14167 + tax 13623.6; payable 4783.8 (base 2917, tax 244.8, penalty 1622, withoutPenalty 3161.8); tickets {"PAX2":"3812408222856(Booked)"}
- tax/base difference original -> reissued booking: base 2917, tax 244.8, per code {"E3":232,"Q7":2,"XL":10.8}; original 24628.8 = base 11250 + tax 13378.8 -> reissued 29412.6 = base 14167 + tax 13623.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 29412.6 = base 14167 + tax 13623.6
- cleanup 9FOZGW: Void 409 cid 6feef23f-dcc5-406c-b49a-4d5dd5a6e63f NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222856(Booked) => STILL ACTIVE
