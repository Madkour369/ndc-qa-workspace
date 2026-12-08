# BUG-06 - Reprice - modifyPrice.taxesAndFees is empty in Reshop and lists the whole ticket's taxes (7566) in Reprice/Exchange

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: FAIL**
- Reshop modifyPrice.taxesAndFees EMPTY with taxDifference 13; Reprice taxesAndFees sum 13 vs taxDifference 13 (bug: whole-ticket 7566)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 0e69cbc9-c3e5-4777-9ff4-9722e75c8ee5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 3586f762-eb22-4346-b4ea-5604682c4344 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 475c7cb5-bfd3-4692-bf51-5f83c798ef89 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 093ff603-e531-4b5a-bfdf-410d7987b940 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | f2d6ac58-923c-431b-ba02-521b98875f8f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 037e11a0-7c32-4dbd-9c0f-6f9169a422a4 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | f063cd08-dddd-41ea-ac4d-6db2ea1b864c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 900fc2ba-21cc-4940-9f88-31510258eb5f | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 2806a4a0-47e8-4f52-9cf4-fffce7af80ca | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 5d623183-c33b-47f9-9e54-abb8762f713d | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE7HD7 / gdsPNR 
- tickets before: MS-772453757329(Booked)
- tickets after: MS-772453757330(Booked)
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}]}]}
- Reshop offer modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[]}]}
- Exchange response keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- Retrieve priceDetails: {"totalAncillariesAmount":{"amount":1500,"currency":"EGP"},"totalPassengersAncillaries":[{"ancillaryCode":"PENF_1","serviceCode":"PENF","amount":{"amount":1500,"currency":"EGP"}}],"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalSelectedSeats":[],"totalAmount":{"amount":12834,"currency":"EGP"},"totalTaxAmount":{"amount":9298,"currency":"EGP"},"totalBaseAmount":{"amount":2036,"currency":"EGP"},"taxesAndFees":[{"code":"EG","amount":{"amount":150,"currency":"EGP"}},{"code":"EQ","amount":{"amount":108,"currency":"EGP"}},{"code":"JK","amount":{"amount":100,"currency":"EGP"}},{"code":"O2","amount":{"amount":15,"currency":"EGP"}},{"code":"O9","amount":{"amount":54,"currency":"EGP"}},{
- cleanup YE7HD7: void 409 cid 99b2de0c-191c-4e0f-ab62-0dcfe5e2fb0d, tickets after: MS-772453757330(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"99b2de0c-191c-4e0f-ab62-0dcfe5e2fb0d","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
