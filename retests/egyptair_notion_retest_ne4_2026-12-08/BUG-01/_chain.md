# BUG-01 - Retrieve after Exchange - Retrieve shows the OLD ticket number (carrierCode null) instead of the new ticket

- Retest date: 2026-12-08, environment ne4, supplier EgyptAir, selector EGY
- **Verdict: PASS**
- old ticket 772453757316 -> Retrieve after exchange shows MS-772453757317 (carrierCode MS); Exchange response ticket 772453757317. Void of the reissued PNR still 409 (separate bug, Pending).

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | ece6f6af-28bf-4600-958e-a5bc4c8b4806 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | d76321c1-59b5-41ca-8b0a-76c9df97434a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 36982f4d-17bc-4e1b-958a-05a5cf0c3260 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | e632d905-cc7a-4bae-b822-918183af622c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 2786b2a3-a994-4d9b-b7c0-6dcfc0ba1cc0 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3aa1b7ff-1058-42a2-9b97-1736cd232f9b | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 33db203c-2380-45ed-a607-dd0582e840dc | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | b5fabf49-00be-45e1-8164-061bbcdd5c80 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 22cf14ed-712d-45a5-b54e-efac9932cb47 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9a6d07aa-4f45-40b9-b87f-d7b28808e9e9 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE5P89 / gdsPNR 
- tickets before: MS-772453757316(Booked)
- tickets after: MS-772453757317(Booked)
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}]}]}
- Reshop offer modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[]}]}
- Exchange response keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- cleanup YE5P89: void 409 cid 65078d8f-4834-4e66-ba8e-4a52d48cbdd0, tickets after: MS-772453757317(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"65078d8f-4834-4e66-ba8e-4a52d48cbdd0","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re

Note: the harness crashed on a logging line after step 10 (script bug, fixed afterwards); the chain evidence above is complete and unaffected.
