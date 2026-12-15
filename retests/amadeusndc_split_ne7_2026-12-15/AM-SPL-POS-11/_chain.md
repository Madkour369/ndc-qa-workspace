# AM-SPL-POS-11 - Reissue the whole booking first, then split the reissued booking

- Run: 2026-12-15T14:40:31.235Z -> 2026-12-15T14:42:15.856Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue + Split; type: End-to-end
- **Verdict: FAIL**
- Split after reissue HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 38658: Technical Error - Please contact your helpdesk
- PNRs: 9FP4AQ (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 83108083-2479-4956-aa01-d7265c19ff85 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 13141.6; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8 | da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 257.6 | da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 17000 - original 17000 = 0; reported 0 | da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 13141.6 - original 13141.6 = 0; reported 257.6 | da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 13399.2 != totalTaxAmount 13141.6; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8 | 7ee2cd8f-8abd-42ec-9c71-ef0387a696b7 |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 3501.6 = base 0 + tax 257.6 + penalty 3244; ADTx2: 1750.8 (pen 1622) | 7ee2cd8f-8abd-42ec-9c71-ef0387a696b7 |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 30141.6 = base 17000 + tax 13141.6, payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6) / Reprice 30141.6 = base 17000 + tax 13141.6, payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6) | 7ee2cd8f-8abd-42ec-9c71-ef0387a696b7 |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FP4AQ (booking 9FP4AQ); originalPnr  | 99031afa-367c-4042-8679-e8370229ccab |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6) / Exchange payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6) | 99031afa-367c-4042-8679-e8370229ccab |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 33643.2 = base 17000 + tax 13399.2; 2 passenger entries add up; tax codes 13 | 99031afa-367c-4042-8679-e8370229ccab |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 33643.2 = base 17000 + tax 13399.2; 2 passenger entries add up; tax codes 13 | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 33643.2 = base 17000 + tax 13399.2 vs Reprice 30141.6 = base 17000 + tax 13141.6 | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 257.6 (per code {"E3":232,"Q7":4,"XL":21.6}); Reprice 257.6 | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 0; Reprice 0 | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222845(Booked)","PAX3":"3812408222846(Booked)"} after {"PAX2":"3812408222848(Booked)","PAX3":"3812408222849(Booked)"} | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-16"] have ["SM471 CAI-JED 2027-02-16T01:25"] | c846aa14-10c0-445c-8b8f-82e1ef3337da |
| 18 | Split 200 on a reissued booking | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 38658: Technical Error - Please contact your helpdesk | b07526da-799d-4e27-8d78-d1c54e1f50d8 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1384 | 3206b827-2b71-4ffe-8d03-ddee92d23d48 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 721 | 6f5d9461-c58e-4b91-8784-7970f33ee0a5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | 8c9b6135-35c7-4e1a-978d-41e7be8fd12b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18403 | e71651ed-a31d-41b1-a437-d41ef2d914e4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5725 | 6e6f07ed-2888-46c2-85be-44658652ecd6 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4929 | 1aac6cbf-56c9-48e7-a19b-d8e67e553ff8 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2656 | 83108083-2479-4956-aa01-d7265c19ff85 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 6052 | da5143a1-08d8-485d-ad4b-f1aa0ccbc4e7 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2178 | 7ee2cd8f-8abd-42ec-9c71-ef0387a696b7 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 26673 | 99031afa-367c-4042-8679-e8370229ccab | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 6342 | c846aa14-10c0-445c-8b8f-82e1ef3337da | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Split_AfterReissue | POST api/v2/FlightBooking/Split | 409 | 11941 | b07526da-799d-4e27-8d78-d1c54e1f50d8 | 12_Split_AfterReissue_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- PNR 9FP4AQ gdsPNR 9FPZ72; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222845(Booked)","PAX3":"3812408222846(Booked)"}
- Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-16T01:25:00 family SPECIALEU rbd K; priceDetails 30141.6 = base 17000 + tax 13141.6; payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6)
- Reprice priceDetails 30141.6 = base 17000 + tax 13141.6; payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6)
- Exchange pnr 9FP4AQ originalPnr  voidCapability None; priceDetails 33643.2 = base 17000 + tax 13399.2; payable 3501.6 (base 0, tax 257.6, penalty 3244, withoutPenalty 257.6); tickets {"PAX2":"3812408222848(Booked)","PAX3":"3812408222849(Booked)"}
- tax/base difference original -> reissued booking: base 0, tax 257.6, per code {"E3":232,"Q7":4,"XL":21.6}; original 30141.6 = base 17000 + tax 13141.6 -> reissued 33643.2 = base 17000 + tax 13399.2
- voidCapability after Exchange: None; isSplitPnrSupported false
- cleanup 9FP4AQ: Void 409 cid 99e42c93-2214-47f0-9aa0-85d910ef08de NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222848(Booked) => STILL ACTIVE
