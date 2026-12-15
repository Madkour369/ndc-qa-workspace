# AC-BUG-12 - gdsPNR is not required

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- booking gdsPNR ""; Eligibility without gdsPNR → HTTP 200; Reshop without gdsPNR → HTTP 200 (45 offers); control HTTP 200
- PNRs: 94KLT3 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | f7e019df-9497-4441-867f-3b447b684c61 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | c89dc467-cef1-41ff-b5e7-8416bcae587e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | dee083cc-8ea9-4c36-b047-9465c6b9b21c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 7cd95d3e-c7e5-42de-b110-51a61b49a94c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | f5bfd9ec-11b6-43e6-a081-2940863148a9 | 05_Retrieve_req_res.json |
| 6 | Eligibility_NoGdsPNR | POST api/v2/Reissue/Eligibility | 200 | d442b790-3fe4-4380-8bb4-c7fa764e4155 | 06_Eligibility_NoGdsPNR_req_res.json |
| 7 | Reshop_NoGdsPNR | POST api/v2/Reissue/Reshop | 200 | eca0ceec-1775-4615-bd6f-3efcaefba173 | 07_Reshop_NoGdsPNR_req_res.json |
| 8 | Eligibility_Control_WithGdsPNR | POST api/v2/Reissue/Eligibility | 200 | 12221f17-5909-4c25-974d-96ec42be4538 | 08_Eligibility_Control_WithGdsPNR_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94KLT3 / gdsPNR 
- cleanup 94KLT3: Void 200 cid ebebb22d-fc13-4479-bdfd-138a3e0a9644; tickets after: none; VOIDED
