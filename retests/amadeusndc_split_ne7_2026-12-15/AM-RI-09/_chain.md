# AM-RI-09 - Reissue to a cheaper fare: negative difference is not charged

- Run: 2026-12-15T14:11:30.859Z -> 2026-12-15T14:13:26.509Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue lower fare; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 1750.8
- PNRs: 9FLQSX (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | dbefff81-ed30-4879-87a0-b88deb5c0e69 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | a610a336-3a98-450c-832b-48be9410e3c9 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | a610a336-3a98-450c-832b-48be9410e3c9 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 7800 - original 7800 = 0; reported 0 | a610a336-3a98-450c-832b-48be9410e3c9 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | a610a336-3a98-450c-832b-48be9410e3c9 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 2786c3c5-e4ff-424b-8381-24c2769a71d0 |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 1750.8 = base 0 + tax 128.8 + penalty 1622; ADTx1: 1750.8 (pen 1622) | 2786c3c5-e4ff-424b-8381-24c2769a71d0 |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 14370.8 = base 7800 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Reprice 14370.8 = base 7800 + tax 6570.8, payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | 2786c3c5-e4ff-424b-8381-24c2769a71d0 |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FLQSX (booking 9FLQSX); originalPnr  | fbd58b4f-5ba7-4c86-b924-2c04e48f46ae |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) / Exchange payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | fbd58b4f-5ba7-4c86-b924-2c04e48f46ae |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16121.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | fbd58b4f-5ba7-4c86-b924-2c04e48f46ae |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16121.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 382102c7-815e-4e78-91d3-e226841c1283 |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16121.6 = base 7800 + tax 6699.6 vs Reprice 14370.8 = base 7800 + tax 6570.8 | 382102c7-815e-4e78-91d3-e226841c1283 |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | 382102c7-815e-4e78-91d3-e226841c1283 |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 0; Reprice 0 | 382102c7-815e-4e78-91d3-e226841c1283 |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222730(Booked)"} after {"PAX2":"3812408222737(Booked)"} | 382102c7-815e-4e78-91d3-e226841c1283 |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-01-29"] have ["SM475 CAI-JED 2027-01-29T06:05"] | 382102c7-815e-4e78-91d3-e226841c1283 |
| 18 | cheaper fare: totalPayable = penalty only (difference not charged, never negative) | PASS | payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8) | 2786c3c5-e4ff-424b-8381-24c2769a71d0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 12694 | 25ce297a-4cf0-4e94-9c3c-5bfe76984de3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 790 | 7c3be19a-56a0-42bb-b184-7ee78afb5a58 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 138 | c6d6aebb-cbff-41cf-9ca6-5be84930521a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25133 | a54c75e7-b7fd-4698-a3f6-ffe1bfb61394 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5783 | f6d15629-b27a-4420-a186-bf8dd52af5ac | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 3987 | b6fd1dfd-34c7-4417-a61e-54d3eae05553 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2394 | dbefff81-ed30-4879-87a0-b88deb5c0e69 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5687 | a610a336-3a98-450c-832b-48be9410e3c9 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2905 | 2786c3c5-e4ff-424b-8381-24c2769a71d0 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30530 | fbd58b4f-5ba7-4c86-b924-2c04e48f46ae | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5648 | 382102c7-815e-4e78-91d3-e226841c1283 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 3352 | e9ce77c2-9426-4cfd-9136-a3130e5fdfb0 | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM475 CAI-JED 2027-01-22T06:05:00
- PNR 9FLQSX gdsPNR 9FL7U9; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222730(Booked)"}
- Reshop 26 offers (26 SM); chosen SM475 CAI-JED 2027-01-29T06:05:00 family SPECIALEU rbd V; priceDetails 14370.8 = base 7800 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- Reprice priceDetails 14370.8 = base 7800 + tax 6570.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- Exchange pnr 9FLQSX originalPnr  voidCapability None; priceDetails 16121.6 = base 7800 + tax 6699.6; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8); tickets {"PAX2":"3812408222737(Booked)"}
- tax/base difference original -> reissued booking: base 0, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 14370.8 = base 7800 + tax 6570.8 -> reissued 16121.6 = base 7800 + tax 6699.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 16121.6 = base 7800 + tax 6699.6
- booked VEGOW-ADT 14370.8; reissued to SPECIALEU 14370.8; payable 1750.8 (base 0, tax 128.8, penalty 1622, withoutPenalty 128.8)
- cleanup 9FLQSX: Void 409 cid 55b0dd5d-2a18-43f1-893d-966148d6527d NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222737(Booked) => STILL ACTIVE
