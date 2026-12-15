# AC-BUG-05 - Offer priceDetails show the change charge as the base fare; baseDifference 0 and taxDifference = re-collected tax

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- 36 offers, 36 defects (taxDifference 119.8 != max(0, new tax 4582.8 - original tax 4582.8); taxDifference 530.8 != max(0, new tax 4993.8 - original tax 4582.8)). Original base 4300/tax 4582.8; offer0 priceDetails base 7800/tax 4582.8/total 12382.8; modifyPrice baseDifference 3500, taxDifference 119.8, penalty 2011, totalPayable 5630.8; Search fare same flight/RBD 12382.8
- PNRs: 9EBQD5 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | a7777aa5-8466-4ebc-9f6f-2542dfe54296 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | b3a23404-2d04-4a8c-9f79-666ef6ac307c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | c0b847b8-803e-4dcf-a28c-813020e52945 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 609fabbe-3c7c-4294-9e7d-26e65c0c14e5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 957d15b2-001b-4f5e-8770-ef610fd1d581 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 8db1b8a2-12db-459a-bc84-57f9528cd7c8 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | ddf80d92-c241-4f19-8c3f-c48cd4f42bf4 | 07_Reshop_req_res.json |
| 8 | Search_SameDay_Reference | POST api/v2/FlightSearch/Search | 200 | 2cd10548-2f1b-4ac7-9b98-f1e9a14e3851 | 08_Search_SameDay_Reference_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | b509ddd9-5fef-4fa4-b1e8-8df33836c8ec | 09_Reprice_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-14T22:40:00
- PNR 9EBQD5 / gdsPNR 
- original booking: base 4300, tax 4582.8, total 8882.8
- offer0 SM475 CAI-JED 2027-01-21T06:05:00 V: priceDetails {"base":7800,"tax":4582.8,"total":12382.8}; modifyPrice {"totalPayableWithoutPenalty":3619.8,"taxDifference":119.8,"baseDifference":3500,"penalty":2011,"totalPayable":5630.8}
- Search reference for the same flight/RBD: base 7800, tax 4582.8, total 12382.8
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":3619.8,"currency":"EGP"},"taxDifference":{"amount":119.8,"currency":"EGP"},"baseDifference":{"amount":3500,"currency":"EGP"},"penalty":{"amount":2011,"currency":"EGP"},"totalPayable":{"amount":5630.8,"currency":"EGP"},"taxesAndFees":[{"code":"total taxes","amount":{"amount":119.8,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":5630.8,"currency":"EGP"},"paxBaseAmount":{"amount":3500,"
- cleanup 9EBQD5: Void 200 cid 13892d16-6e03-42f7-8ded-b26540c37168; tickets after: none; VOIDED

## QC grading note

QC: partly fixed, still open. Fixed: priceDetails show the new fare (offer0 base 7800 / tax 4582.8 / total 12382.8 = Search fare for the same flight and RBD) and baseDifference 3500 = new base 7800 - original base 4300. Still wrong: taxDifference is always the real tax difference + 119.8 EGP: 119.8 on the 4582.8-tax offers (original tax 4582.8, expected 0) and 530.8 on the 4993.8-tax offers (expected 411). Reprice repeats taxDifference 119.8 as one taxesAndFees entry "total taxes". If the 119.8 EGP is a supplier reissue tax that must be collected, it should be named in taxesAndFees and the bug expectation confirmed by PO; until then the taxDifference row of the bug fails.
