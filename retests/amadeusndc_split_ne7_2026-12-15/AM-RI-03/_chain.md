# AM-RI-03 - Same flight and date, another booking class / fare family

- Run: 2026-12-15T14:43:49.682Z -> 2026-12-15T14:45:17.556Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue booking class; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 4250.8
- PNRs: 9FQE7N (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 9fab5dc7-6fc6-4495-897e-4d4f71ef269e |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6570.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | d42c83a4-e90e-4eba-b65e-4f676a1315f8 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 128.8 | d42c83a4-e90e-4eba-b65e-4f676a1315f8 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 11000 - original 8500 = 2500; reported 2500 | d42c83a4-e90e-4eba-b65e-4f676a1315f8 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 6570.8 - original 6570.8 = 0; reported 128.8 | d42c83a4-e90e-4eba-b65e-4f676a1315f8 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6570.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 1b7ee9d6-e0ca-4ab3-9f31-bab44a1f1024 |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 4250.8 = base 2500 + tax 128.8 + penalty 1622; ADTx1: 4250.8 (pen 1622) | 1b7ee9d6-e0ca-4ab3-9f31-bab44a1f1024 |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 17570.8 = base 11000 + tax 6570.8, payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8) / Reprice 17570.8 = base 11000 + tax 6570.8, payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8) | 1b7ee9d6-e0ca-4ab3-9f31-bab44a1f1024 |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FQE7N (booking 9FQE7N); originalPnr  | 6bce80f8-a5ce-443c-bc7a-75879d1f7589 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8) / Exchange payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8) | 6bce80f8-a5ce-443c-bc7a-75879d1f7589 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 19321.6 = base 11000 + tax 6699.6; 1 passenger entries add up; tax codes 13 | 6bce80f8-a5ce-443c-bc7a-75879d1f7589 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 19321.6 = base 11000 + tax 6699.6; 1 passenger entries add up; tax codes 13 | fd3a84b9-c067-4fb0-8148-90a51ae5994a |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 19321.6 = base 11000 + tax 6699.6 vs Reprice 17570.8 = base 11000 + tax 6570.8 | fd3a84b9-c067-4fb0-8148-90a51ae5994a |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 128.8 (per code {"E3":116,"Q7":2,"XL":10.8}); Reprice 128.8 | fd3a84b9-c067-4fb0-8148-90a51ae5994a |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 2500; Reprice 2500 | fd3a84b9-c067-4fb0-8148-90a51ae5994a |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222855(Booked)"} after {"PAX2":"3812408222857(Booked)"} | fd3a84b9-c067-4fb0-8148-90a51ae5994a |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-16"] have ["SM471 CAI-JED 2027-02-16T01:25"] | fd3a84b9-c067-4fb0-8148-90a51ae5994a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3300 | c360af1a-f2e2-42c5-b239-3d7454037068 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 729 | 4627884d-b719-4768-b4d8-ed135fd3cf2a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | 4953a29d-27b3-473c-8593-418ff8237522 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17586 | 707f3d73-b5cf-4975-bf3e-af13804fcfbe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5446 | 78da9c31-eab0-4763-96c2-852ee086ebec | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4438 | a7271576-d14f-4387-b473-593ffcdc6119 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2992 | 9fab5dc7-6fc6-4495-897e-4d4f71ef269e | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5211 | d42c83a4-e90e-4eba-b65e-4f676a1315f8 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2049 | 1b7ee9d6-e0ca-4ab3-9f31-bab44a1f1024 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 22321 | 6bce80f8-a5ce-443c-bc7a-75879d1f7589 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5103 | fd3a84b9-c067-4fb0-8148-90a51ae5994a | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 3333 | 6135ac1a-fbe8-4deb-be38-03bb6bcdf23a | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-16T01:25:00
- PNR 9FQE7N gdsPNR 9FPOV8; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222855(Booked)"}
- Reshop 23 offers (23 SM); chosen SM471 CAI-JED 2027-02-16T01:25:00 family ECONOMYEU rbd Q; priceDetails 17570.8 = base 11000 + tax 6570.8; payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8)
- Reprice priceDetails 17570.8 = base 11000 + tax 6570.8; payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8)
- Exchange pnr 9FQE7N originalPnr  voidCapability None; priceDetails 19321.6 = base 11000 + tax 6699.6; payable 4250.8 (base 2500, tax 128.8, penalty 1622, withoutPenalty 2628.8); tickets {"PAX2":"3812408222857(Booked)"}
- tax/base difference original -> reissued booking: base 2500, tax 128.8, per code {"E3":116,"Q7":2,"XL":10.8}; original 15070.8 = base 8500 + tax 6570.8 -> reissued 19321.6 = base 11000 + tax 6699.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 19321.6 = base 11000 + tax 6699.6
- cleanup 9FQE7N: Void 409 cid 1becc545-3c51-4f3a-8795-2e4bd8d80413 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222857(Booked) => STILL ACTIVE
