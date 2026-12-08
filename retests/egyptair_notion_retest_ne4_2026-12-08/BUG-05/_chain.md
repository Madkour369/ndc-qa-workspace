# BUG-05 - Retrieve after Exchange - Booking price shows only the exchange charge (base 0); the new ticket fare is lost

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Retrieve after exchange: totalBase 2036, totalTax 9298, penalty ancillary 1500, total 12834 (before exchange total 11321)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | ec8e8292-2c45-4b81-b8c3-604baeed5abb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 30662f4c-9c65-471a-b193-a29dab174e98 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 12a19a34-5627-4475-8c6b-24d02c3d861a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 810e41e6-bf0c-4fb9-bdd1-b674eb5a919f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9e7f8ce8-9684-4ccf-b143-bd34dcd58842 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5167adfa-c132-4450-bec7-230af0abf7f7 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 0b63047c-6469-41c8-84ab-2bb33b1ce801 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 31c743f1-68ae-46c3-9452-66a7d55dff1a | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | adcb110a-c63a-4079-ad24-510ff44697ad | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 80ab9402-a5a2-4c08-b706-50dbc4ef1b67 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE82FR / gdsPNR 
- tickets before: MS-772453757327(Booked)
- tickets after: MS-772453757328(Booked)
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}]}]}
- Reshop offer modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[]}]}
- Exchange response keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- Retrieve priceDetails: {"totalAncillariesAmount":{"amount":1500,"currency":"EGP"},"totalPassengersAncillaries":[{"ancillaryCode":"PENF_1","serviceCode":"PENF","amount":{"amount":1500,"currency":"EGP"}}],"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalSelectedSeats":[],"totalAmount":{"amount":12834,"currency":"EGP"},"totalTaxAmount":{"amount":9298,"currency":"EGP"},"totalBaseAmount":{"amount":2036,"currency":"EGP"},"taxesAndFees":[{"code":"EG","amount":{"amount":150,"currency":"EGP"}},{"code":"EQ","amount":{"amount":108,"currency":"EGP"}},{"code":"JK","amount":{"amount":100,"currency":"EGP"}},{"code":"O2","amount":{"amount":15,"currency":"EGP"}},{"code":"O9","amount":{"amount":54,"currency":"EGP"}},{
- cleanup YE82FR: void 409 cid 0dc9dd96-8157-4919-b69a-d7d5754bc123, tickets after: MS-772453757328(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"0dc9dd96-8157-4919-b69a-d7d5754bc123","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
