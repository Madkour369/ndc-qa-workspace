# AC-BUG-05 - Offer priceDetails show the change charge as the base fare; baseDifference 0 and taxDifference = re-collected tax

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL (partially fixed)**
- priceDetails now show the new fare (base 4300 / tax 4582.8 / total 8882.8 = Search fare for the same flight and RBD) and baseDifference is 0 = new base - original base (fixed). Still wrong: taxDifference is 119.8 on every offer although the new tax (4582.8) equals the original tax (4582.8); the bug expects taxDifference = max(0, new tax - original tax) = 0 and the penalty separate. Reprice repeats taxDifference 119.8 (taxesAndFees one entry "total taxes").
- PNRs: 94IUW3 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 93d0aee4-34eb-4ce9-8ee5-26debb97e0cc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | a3f68e90-7232-4993-b89d-28a127c9e9f3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 54d39f15-f459-4d7b-9e1e-c29f66c049f7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 63f0e8dc-f878-4138-9927-d52d86d9e659 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | e463dd29-06c0-4e2c-a18d-1806a74c16b3 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 00b11fd3-75dc-4251-9e9f-8039b7e2a1e5 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | baa1fddc-0078-4349-b3f5-451bdcc49a5c | 07_Reshop_req_res.json |
| 8 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 684a8f2e-d2e6-46f7-8adf-7b47d5c08420 | 08_Search_SameDay_Reference_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | b3606b99-0a22-4390-907b-37e2da2462ff | 09_Reprice_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94IUW3 / gdsPNR 
- original booking: base 4300, tax 4582.8, total 8882.8
- offer0 SM471 CAI-JED 2027-01-19T01:25:00 S: priceDetails {"base":4300,"tax":4582.8,"total":8882.8}; modifyPrice {"totalPayableWithoutPenalty":119.8,"taxDifference":119.8,"baseDifference":0,"penalty":2011,"totalPayable":2130.8}
- Search reference for the same flight/RBD: base 4300, tax 4582.8, total 8882.8
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":119.8,"currency":"EGP"},"taxDifference":{"amount":119.8,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":2011,"currency":"EGP"},"totalPayable":{"amount":2130.8,"currency":"EGP"},"taxesAndFees":[{"code":"total taxes","amount":{"amount":119.8,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":2130.8,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currenc
- cleanup 94IUW3: Void 200 cid 70d8e5c9-0bb6-4f5c-a835-4468ff0b3f0a; tickets after: none; VOIDED
- Regraded by QC: the automatic check covered priceDetails and baseDifference only; taxDifference row of the bug still fails.
