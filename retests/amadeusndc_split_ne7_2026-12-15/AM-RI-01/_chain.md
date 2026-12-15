# AM-RI-01 - Date change, 1 ADT: penalty, base and tax differences match the original and the new fare; Exchange = Reprice; post-exchange Retrieve shows the new fare

- Run: 2026-12-15T14:08:51.928Z -> 2026-12-15T14:10:32.109Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue date; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 5790.8
- PNRs: 9FJTLB (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 83cb2aca-b2f4-4a13-9f4d-feaba516a03d |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | ae2b7e55-889e-488e-8c9f-95094fc54407 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | ae2b7e55-889e-488e-8c9f-95094fc54407 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 7800 - original 4300 = 3500; reported 3500 | ae2b7e55-889e-488e-8c9f-95094fc54407 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | ae2b7e55-889e-488e-8c9f-95094fc54407 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | fe26ee5e-d790-44a4-955b-7fa87eb79399 |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 5790.8 = base 3500 + tax 128.8 + penalty 2162; ADTx1: 5790.8 (pen 2162) | fe26ee5e-d790-44a4-955b-7fa87eb79399 |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 14370.8 = base 7800 + tax 6570.8, payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8) / Reprice 14370.8 = base 7800 + tax 6570.8, payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8) | fe26ee5e-d790-44a4-955b-7fa87eb79399 |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FJTLB (booking 9FJTLB); originalPnr  | f63599f5-570d-4818-a4c8-47100ef4bd69 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8) / Exchange payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8) | f63599f5-570d-4818-a4c8-47100ef4bd69 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | f63599f5-570d-4818-a4c8-47100ef4bd69 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 16661.6 = base 7800 + tax 6699.6; 1 passenger entries add up; tax codes 13 | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 16661.6 = base 7800 + tax 6699.6 vs Reprice 14370.8 = base 7800 + tax 6570.8 | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 3500; Reprice 3500 | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222703(Booked)"} after {"PAX2":"3812408222715(Booked)"} | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-01-21"] have ["SM475 CAI-JED 2027-01-21T06:05"] | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6817 | 2c1d6443-814a-44c1-bd27-24904fc9725c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2668 | 7fc41683-8fe3-451a-a22d-bdf3da1fe4b5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 209 | bba14d33-ee81-4a09-ab8c-53acba8ad247 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24244 | 638bf465-ab64-4f9a-8288-11b84d37d31f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5221 | 6ca10306-e4ce-496b-ac22-0ffa3140688d | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4205 | d1a96f89-e2e4-4257-9337-1a5c75728bbc | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2474 | 83cb2aca-b2f4-4a13-9f4d-feaba516a03d | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 4793 | ae2b7e55-889e-488e-8c9f-95094fc54407 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 1923 | fe26ee5e-d790-44a4-955b-7fa87eb79399 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 21311 | f63599f5-570d-4818-a4c8-47100ef4bd69 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5408 | d411e6ee-2fb6-4fd8-bd1d-80cdbb5bc634 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 2970 | 331233eb-fcaa-42ae-8fdf-d218faecf1b2 | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 10870.8 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJTLB gdsPNR 9FJWYE; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222703(Booked)"}
- Reshop 24 offers (24 SM); chosen SM475 CAI-JED 2027-01-21T06:05:00 family SPECIALEU rbd V; priceDetails 14370.8 = base 7800 + tax 6570.8; payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8)
- Reprice priceDetails 14370.8 = base 7800 + tax 6570.8; payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8)
- Exchange pnr 9FJTLB originalPnr  voidCapability None; priceDetails 16661.6 = base 7800 + tax 6699.6; payable 5790.8 (base 3500, tax 128.8, penalty 2162, withoutPenalty 3628.8); tickets {"PAX2":"3812408222715(Booked)"}
- tax/base difference original -> reissued booking: base 3500, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 10870.8 = base 4300 + tax 6570.8 -> reissued 16661.6 = base 7800 + tax 6699.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 16661.6 = base 7800 + tax 6699.6
- cleanup 9FJTLB: Void 409 cid 1abc4e89-4666-4b6c-a22d-b00cfac3514b NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222715(Booked) => STILL ACTIVE
