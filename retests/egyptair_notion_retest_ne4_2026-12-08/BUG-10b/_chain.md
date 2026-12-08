# BUG-10b - Exchange - 409 could not create the payment (multi-city)

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Exchange 200; baseDifference 0 EGP; tickets after: MS-772453757338(Booked)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 83e630c4-c7b1-421d-a75f-9e1e074afb61 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | c1b254a6-bc0a-4168-9eb6-6cf77964b7ba | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | cc8299db-213b-44ec-9753-fdd95919518a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 52453a9b-f546-42de-8e75-8a808907d26a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | a213e6f1-7d6f-4d47-8577-7ec8b4034cca | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | ac5d0d98-87c4-478e-9f2c-9d25c286e8ad | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 74e1438c-0fdd-4b05-925b-20269f7ce2bf | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | fb132d43-39c5-49db-837f-1904d58d0204 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 6518747c-a39d-4659-ac1e-527bf14383d7 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 57320dbf-d3a7-4676-be48-8a4a39018d26 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer price 27532 EGP
- booked offer: MS667 CAI-JED 2027-01-07T08:10:00 | MS905 CAI-DXB 2027-01-14T13:45:00
- PNR YEB29G / gdsPNR 
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":128,"currency":"EGP"},"taxDifference":{"amount":128,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":2000,"currency":"EGP"},"totalPayable":{"amount":2128,"currency":"EGP"},"taxesAndFees":[{"code":"E3","amount":{"amount":115,"currency":"EGP"}},{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":
- Exchange 200; baseDifference 0 EGP; tickets after: MS-772453757338(Booked)
- cleanup YEB29G: void 409 cid c3197824-3039-4835-baa3-15e4b1edad1e, tickets after: MS-772453757338(Booked), bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"c3197824-3039-4835-baa3-15e4b1edad1e","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
