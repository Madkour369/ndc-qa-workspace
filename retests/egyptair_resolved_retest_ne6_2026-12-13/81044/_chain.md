# ADO #81044 - [Void after Exchange] A reissued PNR cannot be voided (Void 409)

- Retest date: 2026-12-13, environment ne6 (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier EgyptAir, selector EGY
- **Verdict: FAIL (supplier limitation per dev)**
- Void after exchange -> HTTP 409 cid 0fced1f9-61b5-46a8-9705-253f7a403efa; tickets after: MS-772453758458(Booked); bookingStatus Booked
- PNRs: Z8IU73 (STILL ACTIVE)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 0e8703d0-3e48-4435-b2ba-51eb0d67386a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | bc5acfc1-16c8-4c28-9e22-3064de27e244 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 36204e97-6b19-4b9b-b360-8bb855dce7fd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | b1b45362-e700-4e81-b955-d1c054cbba83 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 25e0aa21-3044-473a-a550-1dacc696a7f7 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | b055cafc-6bf3-4ae2-b90f-5068d17da1b9 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 52f8954f-9193-43fc-9bcc-7c91e5484251 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 927d2531-979e-4550-9f38-8c0f51d367a5 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 0e0c234e-2961-484a-bda5-635fa2d99d65 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 44594749-3be9-464e-b91f-dd54b8a069c3 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9571c0e0-0569-4530-8ec7-16f818f41bbd | 11_Retrieve_BeforeVoid_req_res.json |
| 12 | Void | POST api/v2/FlightBooking/Void | 409 | 0fced1f9-61b5-46a8-9705-253f7a403efa | 12_Void_req_res.json |
| 13 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 2acecda6-2309-49d1-b032-47f0e41e4203 | 13_Retrieve_AfterVoid_req_res.json |

## Observations

- booked offer 11369 EGP: MS905 CAI-DXB 2027-01-12T13:45:00
- PNR Z8IU73 / gdsPNR 
- cleanup Z8IU73: Void 409 cid 0fced1f9-61b5-46a8-9705-253f7a403efa; tickets after: MS-772453758458(Booked); bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"0fced1f9-61b5-46a8-9705-253f7a403efa","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
- Developer comment (ADO 2026-12-10): "void is not supported after exchange" (supplier answer).
