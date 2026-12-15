# AC-BUG-03 - Passenger types/counts that do not match the booking are accepted (200, priced)

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- Reshop_Only2ADT: HTTP 200 (45 offers); Reshop_InfantAsChild: HTTP 200 (45 offers); Reshop_3ADT: HTTP 200 (45 offers); control: HTTP 200 (45 offers)
- PNRs: 94KX6C (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7f5e5e90-f689-4830-8fe3-dd5068cacad2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 0bfc058e-552e-4c9c-a46f-1cf2b85476a1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 28d5e27a-3e5f-4c52-b2b1-0b0440514e8f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 9da80ebf-4414-4fb1-9cbc-0dd89ee48cd7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 0343d3e7-c3a2-4657-b98a-76afc65e79bf | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | f51a5f31-645c-4fc6-95fb-287040a9b45b | 06_Eligibility_req_res.json |
| 7 | Reshop_Only2ADT | POST api/v2/Reissue/Reshop | 200 | 8c9775fe-55d1-419e-85c5-1fb202a61cbc | 07_Reshop_Only2ADT_req_res.json |
| 8 | Reshop_InfantAsChild | POST api/v2/Reissue/Reshop | 200 | 406bc248-c112-492a-b2f8-cb7c9c0a712d | 08_Reshop_InfantAsChild_req_res.json |
| 9 | Reshop_3ADT | POST api/v2/Reissue/Reshop | 200 | efe4cb47-4172-44c6-9204-93280e4f41ba | 09_Reshop_3ADT_req_res.json |
| 10 | Reshop_Control_2ADT1INF | POST api/v2/Reissue/Reshop | 200 | cebd9b4d-a49a-4231-bb41-42432bbe41d7 | 10_Reshop_Control_2ADT1INF_req_res.json |

## Observations

- booked offer 21744.4 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94KX6C / gdsPNR 
- cleanup 94KX6C: Void 200 cid d82a11fa-e72b-49a1-99f9-8302dba2cd3c; tickets after: none; VOIDED
