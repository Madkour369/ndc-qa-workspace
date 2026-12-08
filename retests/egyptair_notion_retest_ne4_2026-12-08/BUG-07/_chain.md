# BUG-07 - Reprice - Re-collected taxes (E3/Q7/XL = 128 EGP) reported as baseDifference while taxDifference is 0

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Reprice baseDifference 0, taxDifference 13, taxes listed Q7=2/XL=11 (sum 13)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 12265fbe-e0ad-4d53-8850-4ffd9d9b0900 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 3d228ec7-9096-4448-960b-ca110cc1f3b1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 7665f87a-fd04-490f-9205-a73485a7f3e7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 33861053-9962-4c12-a3b2-8ff3b93acdae | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | a835d9ce-4bbd-4eaa-9c6d-4fe2a3a837c0 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 760cea3a-3110-4e4b-a70a-27bb65eb54db | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 4f6d7ac0-7463-4859-ad3b-9780433d6f34 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8a74c757-7103-4485-b132-635d4c0c98fa | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | b9e3ae2f-bfd2-46f6-8b19-c56f81713708 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 3d70081d-0b69-4707-b8cb-14ca3b0433d0 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE8JJZ / gdsPNR 
- tickets before: MS-772453757331(Booked)
- tickets after: MS-772453757332(Booked)
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}]}]}
- Reshop offer modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[]}]}
- Exchange response keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- Retrieve priceDetails: {"totalAncillariesAmount":{"amount":1500,"currency":"EGP"},"totalPassengersAncillaries":[{"ancillaryCode":"PENF_1","serviceCode":"PENF","amount":{"amount":1500,"currency":"EGP"}}],"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalSelectedSeats":[],"totalAmount":{"amount":12834,"currency":"EGP"},"totalTaxAmount":{"amount":9298,"currency":"EGP"},"totalBaseAmount":{"amount":2036,"currency":"EGP"},"taxesAndFees":[{"code":"EG","amount":{"amount":150,"currency":"EGP"}},{"code":"EQ","amount":{"amount":108,"currency":"EGP"}},{"code":"JK","amount":{"amount":100,"currency":"EGP"}},{"code":"O2","amount":{"amount":15,"currency":"EGP"}},{"code":"O9","amount":{"amount":54,"currency":"EGP"}},{
- cleanup YE8JJZ: void 409 cid 29d83267-cf2b-481d-8427-b1115da2359a, tickets after: MS-772453757332(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"29d83267-cf2b-481d-8427-b1115da2359a","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
