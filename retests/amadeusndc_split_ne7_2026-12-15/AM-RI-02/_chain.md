# AM-RI-02 - Destination change CAI-JED -> CAI-RUH, 1 ADT

- Run: 2026-12-15T14:33:00.008Z -> 2026-12-15T14:34:36.219Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue destination; type: Positive
- **Verdict: FAIL**
- Exchange 200; payable 2225.8
- PNRs: 9FOJ2A (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 8b10480b-e959-40e9-989f-184d2e09c3f7 |
| 2 | Reshop offer: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 6545.8; ADT: taxesAndFees [] while paxTotalTaxAmount 6545.8 | 97b57e0c-e331-484a-89de-5094605ccc13 |
| 3 | Reshop offer: modifyPrice adds up | FAIL | taxesAndFees [] while taxDifference 103.8 | 97b57e0c-e331-484a-89de-5094605ccc13 |
| 4 | Reshop baseDifference = new base - original base | PASS | new base 9000 - original 8500 = 500; reported 500 | 97b57e0c-e331-484a-89de-5094605ccc13 |
| 5 | Reshop taxDifference = new tax - original tax | FAIL | new tax 6545.8 - original 6570.8 = -25; reported 103.8 | 97b57e0c-e331-484a-89de-5094605ccc13 |
| 6 | Reprice selectedOffer: priceDetails and passengerFareBreakdown add up | FAIL | sum(taxesAndFees) 6699.6 != totalTaxAmount 6545.8; ADT: sum(taxesAndFees) 6699.6 != paxTotalTaxAmount 6545.8 | b71461c2-59ad-447b-97b0-d62bcd05027c |
| 7 | Reprice: modifyPrice adds up | PASS | totalPayable 2225.8 = base 500 + tax 103.8 + penalty 1622; ADTx1: 2225.8 (pen 1622) | b71461c2-59ad-447b-97b0-d62bcd05027c |
| 8 | Reprice amounts = Reshop offer amounts | PASS | Reshop 15545.8 = base 9000 + tax 6545.8, payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8) / Reprice 15545.8 = base 9000 + tax 6545.8, payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8) | b71461c2-59ad-447b-97b0-d62bcd05027c |
| 9 | Exchange on the same PNR, originalPnr null | PASS | pnr 9FOJ2A (booking 9FOJ2A); originalPnr  | 18b46f25-0e24-4acc-bcf2-d16f3fcbd6ae |
| 10 | Exchange charges what Reprice quoted | PASS | Reprice payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8) / Exchange payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8) | 18b46f25-0e24-4acc-bcf2-d16f3fcbd6ae |
| 11 | Exchange: priceDetails and passengerFareBreakdown add up | PASS | 17296.6 = base 9000 + tax 6674.6; 1 passenger entries add up; tax codes 13 | 18b46f25-0e24-4acc-bcf2-d16f3fcbd6ae |
| 12 | Retrieve after Exchange: priceDetails and passengerFareBreakdown add up | PASS | 17296.6 = base 9000 + tax 6674.6; 1 passenger entries add up; tax codes 13 | 28628529-cb88-412f-826a-988267e0fe6c |
| 13 | post-exchange booking price = new fare quoted by Reprice | FAIL | Retrieve 17296.6 = base 9000 + tax 6674.6 vs Reprice 15545.8 = base 9000 + tax 6545.8 | 28628529-cb88-412f-826a-988267e0fe6c |
| 14 | Reprice taxDifference = tax of the reissued booking - original tax | PASS | real 103.8 (per code {"E3":116,"Q7":2,"XL":10.8,"YQ":-25}); Reprice 103.8 | 28628529-cb88-412f-826a-988267e0fe6c |
| 15 | Reprice baseDifference = base of the reissued booking - original base | PASS | real 500; Reprice 500 | 28628529-cb88-412f-826a-988267e0fe6c |
| 16 | every passenger has a new ticket number after the Exchange | PASS | before {"PAX2":"3812408222827(Booked)"} after {"PAX2":"3812408222829(Booked)"} | 28628529-cb88-412f-826a-988267e0fe6c |
| 17 | post-exchange booking shows the new itinerary | PASS | want ["CAI-RUH 2027-02-10"] have ["SM461 CAI-RUH 2027-02-10T10:00"] | 28628529-cb88-412f-826a-988267e0fe6c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3199 | 195fc9de-8b84-48b9-81aa-d60dcd8cb789 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 932 | 33823af0-2de3-4bde-9a59-fde175e5bbda | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 137 | 9f283bc3-f591-43ea-b634-f0ed5e34063c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24019 | 8b3cb987-112b-4fc5-85ca-00a76292c166 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6000 | a2c99930-4767-49ab-821c-3f8880e12478 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4039 | 33bb8f3f-5315-40b0-9032-6d886c88c08e | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3250 | 8b10480b-e959-40e9-989f-184d2e09c3f7 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5148 | 97b57e0c-e331-484a-89de-5094605ccc13 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 1918 | b71461c2-59ad-447b-97b0-d62bcd05027c | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 23591 | 18b46f25-0e24-4acc-bcf2-d16f3fcbd6ae | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 4912 | 28628529-cb88-412f-826a-988267e0fe6c | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Search_NewItinerary_Reference | POST api/v2/FlightSearch/Search | 200 | 2284 | 360a3316-33fd-4eb2-ba77-3969728bf793 | 12_Search_NewItinerary_Reference_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOJ2A gdsPNR 9FO2M8; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222827(Booked)"}
- Reshop 20 offers (20 SM); chosen SM461 CAI-RUH 2027-02-10T10:00:00 family ECONOMYEU rbd Q; priceDetails 15545.8 = base 9000 + tax 6545.8; payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8)
- Reprice priceDetails 15545.8 = base 9000 + tax 6545.8; payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8)
- Exchange pnr 9FOJ2A originalPnr  voidCapability None; priceDetails 17296.6 = base 9000 + tax 6674.6; payable 2225.8 (base 500, tax 103.8, penalty 1622, withoutPenalty 603.8); tickets {"PAX2":"3812408222829(Booked)"}
- tax/base difference original -> reissued booking: base 500, tax 103.8, per code {"E3":116,"Q7":2,"XL":10.8,"YQ":-25}; original 15070.8 = base 8500 + tax 6570.8 -> reissued 17296.6 = base 9000 + tax 6674.6
- voidCapability after Exchange: None; isSplitPnrSupported false
- V2 Search for the same flight/family: not found vs reissued booking 17296.6 = base 9000 + tax 6674.6
- cleanup 9FOJ2A: Void 409 cid 972f9d1c-39fa-4671-9349-8764217d110a NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 48009: UNABLE TO PROCESS RESHOP - EXTERNAL PROVIDER ERROR | 911: REFUND REJECTED - DOCUMENT NOT CONFIRMED SALE USE TRDC TO CANCEL; after: Booked SM-3812408222829(Booked) => STILL ACTIVE
