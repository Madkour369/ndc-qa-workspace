# BUG-04 - Reshop - A PNR can be reissued only once (penalty EMD treated as a paid ancillary)

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- 2nd reissue: reshop 200/16 offers, reprice 200, exchange 200

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 54fa1567-c656-4680-ba78-0a122eb19f4f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | dd3762f3-af1a-4993-a8bf-673b992cac47 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 753f7f6e-4c7f-4e85-afeb-b8fd23f1598d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 315f60ed-ca86-48f8-bac9-f126d7879969 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 58853e92-ae5d-47e5-bddb-19cc7cd55065 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 44658eba-24cb-4623-b74e-f6c6be7758a3 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 77de6abe-a6b8-403f-b1ef-8cddcf1b5bbf | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9af51372-477c-4385-8443-fd6a15f9bf14 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 04d99bd1-70cf-46ed-8cc1-046995cacbca | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 1472f62e-ffb4-4499-b7f8-18eeff5b225e | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Second_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 59f0c90f-09b3-4663-832e-39900bf59d74 | 11_Second_Eligibility_req_res.json |
| 12 | Second_Reshop | POST api/v2/Reissue/Reshop | 200 | 16394ba1-0f05-4f4a-86ea-14e9f299702a | 12_Second_Reshop_req_res.json |
| 13 | Second_Reprice | POST api/v2/Reissue/Reprice | 200 | 0f46d5dc-1b7b-4329-971b-32c9ce6172ff | 13_Second_Reprice_req_res.json |
| 14 | Second_Exchange | POST api/v2/Reissue/Exchange | 200 | 4a25ea47-3a0a-4580-b6a7-62d5529e819e | 14_Second_Exchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE87BR / gdsPNR 
- tickets before: MS-772453757324(Booked)
- tickets after: MS-772453757325(Booked)
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}]}]}
- Reshop offer modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[]}]}
- Exchange response keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- Retrieve priceDetails: {"totalAncillariesAmount":{"amount":1500,"currency":"EGP"},"totalPassengersAncillaries":[{"ancillaryCode":"PENF_1","serviceCode":"PENF","amount":{"amount":1500,"currency":"EGP"}}],"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalSelectedSeats":[],"totalAmount":{"amount":12834,"currency":"EGP"},"totalTaxAmount":{"amount":9298,"currency":"EGP"},"totalBaseAmount":{"amount":2036,"currency":"EGP"},"taxesAndFees":[{"code":"EG","amount":{"amount":150,"currency":"EGP"}},{"code":"EQ","amount":{"amount":108,"currency":"EGP"}},{"code":"JK","amount":{"amount":100,"currency":"EGP"}},{"code":"O2","amount":{"amount":15,"currency":"EGP"}},{"code":"O9","amount":{"amount":54,"currency":"EGP"}},{
- 2nd: eligibility 200 reshop 200 offers 16 reprice 200 exchange 200
- cleanup YE87BR: void 409 cid fd099ae5-4b2e-4d8b-a7d3-735d502c62e9, tickets after: MS-772453757326(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"fd099ae5-4b2e-4d8b-a7d3-735d502c62e9","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
