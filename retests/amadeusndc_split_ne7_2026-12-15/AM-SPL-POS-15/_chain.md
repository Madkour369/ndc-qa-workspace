# AM-SPL-POS-15 - Whole-booking reissue without a split stays on the same PNR

- Run: 2026-12-15T14:24:54.728Z -> 2026-12-15T14:26:31.260Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue (control); type: Positive
- **Verdict: FAIL**
- Exchange 200
- PNRs: 9FMISQ (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | eccb2f98-ccd8-4a12-a617-04c8c2ac2ca9 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 13141.6; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | 95b9b468-b37b-4adb-a348-20ac8a95f9c1 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 257.6 | 95b9b468-b37b-4adb-a348-20ac8a95f9c1 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 17000 - original 15600 = 1400; reported 1400 | 95b9b468-b37b-4adb-a348-20ac8a95f9c1 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 13141.6 - original 13141.6 = 0; reported 257.6 | 95b9b468-b37b-4adb-a348-20ac8a95f9c1 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 13399.2 != totalTaxAmount 13141.6; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 87ed0ff3-baa6-4ce8-b696-8fcfeda81dff |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 4901.6 = base 1400 + tax 257.6 + penalty 3244; ADTx2: 2450.8 (pen 1622) | 87ed0ff3-baa6-4ce8-b696-8fcfeda81dff |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 30141.6 = base 17000 + tax 13141.6, payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6) / Reprice 30141.6 = base 17000 + tax 13141.6, payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6) | 87ed0ff3-baa6-4ce8-b696-8fcfeda81dff |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FMISQ (booking 9FMISQ); originalPnr  | cb629d2b-1165-4a54-9bb9-841d080f5c09 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6) / Exchange payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6) | cb629d2b-1165-4a54-9bb9-841d080f5c09 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 33643.2 = base 17000 + tax 13399.2; 2 passenger entries add up; tax codes 13 | cb629d2b-1165-4a54-9bb9-841d080f5c09 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 33643.2 = base 17000 + tax 13399.2; 2 passenger entries add up; tax codes 13 | 7da195e1-8660-4d49-a49d-647ffcb4b132 |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 33643.2 = base 17000 + tax 13399.2 vs Reprice 30141.6 = base 17000 + tax 13141.6 | 7da195e1-8660-4d49-a49d-647ffcb4b132 |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 257.6 (per code {"E3":232,"Q7":4,"XL":21.6}); Reprice 257.6 | 7da195e1-8660-4d49-a49d-647ffcb4b132 |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 1400; Reprice 1400 | 7da195e1-8660-4d49-a49d-647ffcb4b132 |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222792(Booked)","PAX3":"3812408222793(Booked)"} after {"PAX2":"3812408222794(Booked)","PAX3":"3812408222795(Booked)"} | 7da195e1-8660-4d49-a49d-647ffcb4b132 |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-02"] have ["SM471 CAI-JED 2027-02-02T01:25"] | 7da195e1-8660-4d49-a49d-647ffcb4b132 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2007 | 2c1ab665-afd1-4518-babd-731dc404ac7c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 729 | 0972bad3-dc34-4c84-9918-84bf160bad21 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | ef4e9b5d-3499-4708-91cc-2c2828f5949a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 19520 | a72abb71-199f-406a-8935-b8a0b92df61d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5990 | 770c4ddf-28ea-4d99-b00b-d5992a85db7d | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4737 | bbd05e3c-0e14-493a-a861-40ef1533a605 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2782 | eccb2f98-ccd8-4a12-a617-04c8c2ac2ca9 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5840 | 95b9b468-b37b-4adb-a348-20ac8a95f9c1 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2023 | 87ed0ff3-baa6-4ce8-b696-8fcfeda81dff | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 28556 | cb629d2b-1165-4a54-9bb9-841d080f5c09 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5337 | 7da195e1-8660-4d49-a49d-647ffcb4b132 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 1561 | 40c1104f-889c-4a66-8599-623e43abc15c | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMISQ gdsPNR 9FN372; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222792(Booked)","PAX3":"3812408222793(Booked)"}
- Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-02T01:25:00 family SPECIALEU rbd K; priceDetails 30141.6 = base 17000 + tax 13141.6; payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6)
- Reprice priceDetails 30141.6 = base 17000 + tax 13141.6; payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6)
- Exchange pnr 9FMISQ originalPnr  voidCapability None; priceDetails 33643.2 = base 17000 + tax 13399.2; payable 4901.6 (base 1400, tax 257.6, penalty 3244, withoutPenalty 1657.6); tickets {"PAX2":"3812408222794(Booked)","PAX3":"3812408222795(Booked)"}
- tax/base difference original -> reissued booking: base 1400, tax 257.6, per code {"E3":232,"Q7":4,"XL":21.6}; original 28741.6 = base 15600 + tax 13141.6 -> reissued 33643.2 = base 17000 + tax 13399.2
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 33643.2 = base 17000 + tax 13399.2
- cleanup 9FMISQ: Void 409 cid 62fa6aeb-01ff-40e5-9819-42f36ce4aae2 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222794(Booked), SM-3812408222795(Booked) => STILL ACTIVE
