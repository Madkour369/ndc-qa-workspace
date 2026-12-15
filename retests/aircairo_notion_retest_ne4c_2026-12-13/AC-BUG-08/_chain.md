# AC-BUG-08 - Change penalty split evenly over every passenger, infants included; passengers listed one by one with quantity 1

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- 2 ADT + 1 CHD + 1 INF: ADT x1: penalty 1508.25, total 1628.05; ADT x1: penalty 1508.25, total 1628.05; CHD x1: penalty 1508.25, total 1628.05; INF x1: penalty 1508.25, total 1628.05 (one line per type: false; infant penalty equal to adult: true)
- PNRs: 94LROO (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 98ccaad1-ee77-4621-b652-58c45b62fd2d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 8d244bb0-14af-4666-a3ff-19a687e59e93 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 57a021ee-fafb-4f59-b55f-d40ada673561 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | dfcf7bfe-5d60-42a1-b4ac-b5d5ffe7c4d7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4f5d8c73-aae6-476c-98ea-1f3781cdde2a | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | d2c6fbeb-289a-4a3f-be05-39545241a3d1 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 76856792-0e3c-448b-9cfd-f86a2534e634 | 07_Reshop_req_res.json |

## Observations

- booked offer 29552.2 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94LROO / gdsPNR 
- modifyPrice passengerFareBreakdown: ADT x1: penalty 1508.25, total 1628.05; ADT x1: penalty 1508.25, total 1628.05; CHD x1: penalty 1508.25, total 1628.05; INF x1: penalty 1508.25, total 1628.05; total penalty 6033
- cleanup 94LROO: Void 200 cid 3a536785-031a-436f-b67c-b59db664a83a; tickets after: none; VOIDED
