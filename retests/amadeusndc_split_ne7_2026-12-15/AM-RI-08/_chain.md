# AM-RI-08 - Date change for 2 ADT + 1 CHD + 1 INF: per-passenger penalty, base and tax differences

- Run: 2026-12-15T14:44:45.491Z -> 2026-12-15T14:46:41.912Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue mixed party; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 5381.2
- PNRs: 9FQ48T (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | f5ee8fac-8147-456a-bda0-9d3538770618 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 24649.2; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8; CHD: taxesAndFees [] while paxTotalTaxAmount 6570.8; INF: taxesAndFees [] while paxTotalTaxAmount 4936.8 | 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 515.2 | 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 24225 - original 24225 = 0; reported 0 | 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 24649.2 - original 24649.2 = 0; reported 515.2 | 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 25164.4 != totalTaxAmount 24649.2; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8; CHD: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6570.8; INF: sum(taxesAndFees) 5065.6 != paxTotalTaxAmount 4936.8 | fd01da31-6b9c-4469-91e2-9f1bc7cbd294 |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 5381.2 = base 0 + tax 515.2 + penalty 4866; ADTx2: 1750.8 (pen 1622), CHDx1: 1750.8 (pen 1622), INFx1: 128.8 (pen 0) | fd01da31-6b9c-4469-91e2-9f1bc7cbd294 |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 48874.2 = base 24225 + tax 24649.2, payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2) / Reprice 48874.2 = base 24225 + tax 24649.2, payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2) | fd01da31-6b9c-4469-91e2-9f1bc7cbd294 |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FQ48T (booking 9FQ48T); originalPnr  | 4595a441-629a-4f80-bf62-0901de5ffd60 |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2) / Exchange payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2) | 4595a441-629a-4f80-bf62-0901de5ffd60 |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 54255.4 = base 24225 + tax 25164.4; 4 passenger entries add up; tax codes 13 | 4595a441-629a-4f80-bf62-0901de5ffd60 |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 54255.4 = base 24225 + tax 25164.4; 4 passenger entries add up; tax codes 13 | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 54255.4 = base 24225 + tax 25164.4 vs Reprice 48874.2 = base 24225 + tax 24649.2 | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 515.2 (per code {"E3":464,"Q7":8,"XL":43.2}); Reprice 515.2 | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 0; Reprice 0 | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222859(Booked)","PAX3":"3812408222858(Booked)","PAX4":"3812408222860(Booked)","PAX5":"3812408222861(Booked)"} after {"PAX2":"3812408222862(Booked)","PAX3":"3812408222865(Booked)","PAX4":"3812408222863(Booked)","PAX5":"3812408222864(Booked)"} | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-JED 2027-02-16"] have ["SM471 CAI-JED 2027-02-16T01:25"] | 6ce45264-b119-4b96-8298-9284bf9ee88c |
| 18 | infant still linked to its adult after the Exchange | PASS | infants [{"id":"PAX3","parent":"PAX2","ok":true}] | 6ce45264-b119-4b96-8298-9284bf9ee88c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2047 | e855b4b1-c0aa-4309-a548-b030fe208107 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1075 | 413e0d5a-f5a5-48f4-bc5d-32a070e670f9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 306 | 449d9a76-f3b3-46f0-98a2-a39ae5f23a7c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20292 | ac3a0c1b-98e4-48bc-9dc7-76f688e01592 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7583 | 0e3c6b61-a7b0-42bd-ba51-1a243e27e244 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 6090 | 8c5065bf-8f50-4ce8-bba5-807202a50015 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3319 | f5ee8fac-8147-456a-bda0-9d3538770618 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 6821 | 8cb5a6f4-19e6-48aa-a5c7-bf97ee004859 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2250 | fd01da31-6b9c-4469-91e2-9f1bc7cbd294 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36523 | 4595a441-629a-4f80-bf62-0901de5ffd60 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 6969 | 6ce45264-b119-4b96-8298-9284bf9ee88c | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 2591 | 02cd5adc-a3b0-415c-8bb0-f5fa2b4b24e4 | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 48874.2 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- PNR 9FQ48T gdsPNR 9FQ24A; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222859(Booked)","PAX3":"3812408222858(Booked)","PAX4":"3812408222860(Booked)","PAX5":"3812408222861(Booked)"}
- Reshop 24 offers (24 SM); chosen SM471 CAI-JED 2027-02-16T01:25:00 family SPECIALEU rbd K; priceDetails 48874.2 = base 24225 + tax 24649.2; payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2)
- Reprice priceDetails 48874.2 = base 24225 + tax 24649.2; payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2)
- Exchange pnr 9FQ48T originalPnr  voidCapability None; priceDetails 54255.4 = base 24225 + tax 25164.4; payable 5381.2 (base 0, tax 515.2, penalty 4866, withoutPenalty 515.2); tickets {"PAX2":"3812408222862(Booked)","PAX3":"3812408222865(Booked)","PAX4":"3812408222863(Booked)","PAX5":"3812408222864(Booked)"}
- tax/base difference original -> reissued booking: base 0, tax 515.2, per code {"E3":464,"Q7":8,"XL":43.2}; original 48874.2 = base 24225 + tax 24649.2 -> reissued 54255.4 = base 24225 + tax 25164.4
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 54255.4 = base 24225 + tax 25164.4
- cleanup 9FQ48T: Void 409 cid 6f1d6941-9168-49f1-9d3a-1cfb00dffe26 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222862(Booked), SM-3812408222865(Booked), SM-3812408222863(Booked), SM-3812408222864(Booked) => STILL ACTIVE
