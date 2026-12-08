# BUG-08 - Eligibility - A wrong pnr/bookingToken pair returns 200 isChangeable=false instead of an error

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: FAIL**
- Mismatched pairs returned HTTP 200 / 200; control 200 isChangeable=true

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 463eb04a-de4d-49c9-9af5-08b7aca5f618 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7c54b561-4bf3-412f-9d18-276d43869780 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 04899727-c86b-446b-9542-26666d7d8e2c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | a3219867-68f2-4375-9c7b-80778d3c5c24 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | d6a2250c-2d1f-4010-9812-4e9a590372b5 | 05_Retrieve_req_res.json |
| 6 | Search | POST api/v2/FlightSearch/Search | 200 | 65b3ac13-b9bd-44fe-8593-c0596668c6ee | 06_Search_req_res.json |
| 7 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 3f27814d-51a4-4d19-a568-59dd50924b6b | 07_FareConfirm_req_res.json |
| 8 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 65b4bab1-2c40-48c4-9697-0650667a96d8 | 08_AddPassengerDetails_req_res.json |
| 9 | Book | POST api/v2/FlightBooking/Book | 200 | 47b54ec6-92e0-4d7f-b67f-693e7002a26c | 09_Book_req_res.json |
| 10 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9651b97d-2813-4016-8a4d-d1c5a807e3fc | 10_Retrieve_req_res.json |
| 11 | Eligibility_PnrA_TokenB | POST api/v2/Reissue/Eligibility | 200 | 60ef6479-28a0-4a68-a3fd-86472ab8a26d | 11_Eligibility_PnrA_TokenB_req_res.json |
| 12 | Eligibility_PnrB_TokenA | POST api/v2/Reissue/Eligibility | 200 | 44582c2f-7cde-4537-be5d-b38d54526344 | 12_Eligibility_PnrB_TokenA_req_res.json |
| 13 | Eligibility_Control_PnrA_TokenA | POST api/v2/Reissue/Eligibility | 200 | d561777c-f8eb-4916-9160-2fecb726c5e1 | 13_Eligibility_Control_PnrA_TokenA_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE7W55 / gdsPNR 
- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE7RWD / gdsPNR 
- Control (matching pair) HTTP 200 isChangeable=true
- Mismatch A/B HTTP 200 {"isChangeable":true,"isSplitSupported":false}
- Mismatch B/A HTTP 200 {"isChangeable":true,"isSplitSupported":false}
- cleanup YE7RWD: void 200 cid 41936ae2-e64d-498a-8cf7-cc77c2c0f79c, tickets after: none, bookingStatus undefined => VOIDED
- cleanup YE7W55: void 200 cid 521fdefa-ed3c-45ed-b3a3-64e2595b6a6b, tickets after: none, bookingStatus undefined => VOIDED
