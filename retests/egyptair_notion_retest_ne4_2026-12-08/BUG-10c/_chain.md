# BUG-10c - Exchange - 409 could not create the payment (negative difference)

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Exchange 200; baseDifference 0 EGP; tickets after: MS-772453757336(Booked)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1694b7f6-b412-4877-bddd-ecabf5f960ee | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 098d2f7b-2bfb-46ed-930c-c3948b418439 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 0bea8ec6-ee9d-45f7-82f5-60231e03fe72 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 6c939a73-411e-41cc-858f-bb7191eaa27b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 96273e56-9365-47e6-805f-e182e1b57133 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 35966f0a-cd51-4c23-85c6-ed5aecb5eeec | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | a4417e34-1b13-440d-8de7-d913b997f862 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | f2fcd933-594c-48c2-be0a-c4da69ce7373 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 270bbbda-ac81-4462-aaa4-b0123c218c7f | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 45bd2719-96c1-408b-a64d-3c692b5e48e4 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer price 36321 EGP
- booked offer: MS910 CAI-DXB 2027-01-07T22:30:00
- PNR YEBELT / gdsPNR 
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":0,"currency":"EGP"},"totalPayable":{"amount":13,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":13,"currency":"EGP"},"paxBaseAmou
- Exchange 200; baseDifference 0 EGP; tickets after: MS-772453757336(Booked)
- cleanup YEBELT: void 409 cid 3ecb44b1-86b9-4797-a507-fae249baf9d8, tickets after: MS-772453757336(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"3ecb44b1-86b9-4797-a507-fae249baf9d8","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
