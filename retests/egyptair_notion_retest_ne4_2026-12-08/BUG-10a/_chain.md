# BUG-10a - Exchange - 409 could not create the payment (round trip)

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Exchange 200; baseDifference 1 EGP; tickets after: MS-772453757334(Booked)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | cba838d9-34dd-4cef-b46d-a3f5348b0449 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 3cc11ebd-c1b7-4544-b1c6-3c79cd5eeddd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 23381a5a-1411-4fe8-9535-664653cda632 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 69ab3e32-b46d-4cb2-be8e-01ee72772542 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3b68fee4-86ec-42dd-a538-419fd00db9a9 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 58467890-92d0-4fbb-a30e-3a9df317b49d | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | a6b7eacd-31f6-43ca-ba02-2a024449a26e | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8f91f88f-3974-4e4c-bcbe-369d1443326d | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | faf06cf4-eee5-4621-988b-721cb2260d36 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | ac02f33f-2393-4db3-8d0b-ea238565b6c4 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer price 20606 EGP
- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 | MS906 DXB-CAI 2027-01-14T20:00:00
- PNR YE9E29 / gdsPNR 
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":14,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":1,"currency":"EGP"},"penalty":{"amount":2000,"currency":"EGP"},"totalPayable":{"amount":2014,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":2014,"currency":"EGP"},"paxB
- Exchange 200; baseDifference 1 EGP; tickets after: MS-772453757334(Booked)
- cleanup YE9E29: void 409 cid e6172da1-ade4-49b6-9b87-68a967d6bffd, tickets after: MS-772453757334(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"e6172da1-ade4-49b6-9b87-68a967d6bffd","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
