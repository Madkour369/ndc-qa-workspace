# AC-BUG-08 - Change penalty split evenly over every passenger, infants included; passengers listed one by one with quantity 1

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- 2 ADT + 1 CHD + 1 INF: ADT x1: penalty 1508.25, total 4121.8; ADT x1: penalty 1508.25, total 4121.8; CHD x1: penalty 1508.25, total 4121.8; INF x1: penalty 1508.25, total 4121.8 (one line per type: false; infant penalty equal to adult: true)
- PNRs: 9EBQT5 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 65e6215f-f65d-47a4-8252-4163a0ba1eaf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4b44f128-c7c2-4a0d-b4c6-7048b344224f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 0a40d398-f360-40cf-a44f-ee66995705b2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 79c0f12c-8ad6-4199-9831-275429434cf7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 722595c8-2e5f-4d98-9285-34eb31b2d275 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 637fe5fb-0e9f-442e-ad6d-8616fdbd51ad | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 6175cd99-71dc-48ac-a118-0f2183d000f0 | 07_Reshop_req_res.json |

## Observations

- booked offer 29552.2 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-14T22:40:00
- PNR 9EBQT5 / gdsPNR 
- modifyPrice passengerFareBreakdown: ADT x1: penalty 1508.25, total 4121.8; ADT x1: penalty 1508.25, total 4121.8; CHD x1: penalty 1508.25, total 4121.8; INF x1: penalty 1508.25, total 4121.8; total penalty 6033
- cleanup 9EBQT5: Void 200 cid 1d78d44a-3ced-4bad-86c8-6b210c14af34; tickets after: none; VOIDED

## QC grading note

QC: not fixed, unchanged since 2026-12-13. 2 ADT + 1 CHD + 1 INF: modifyPrice.passengerFareBreakdown still has 4 lines of quantity 1 (ADT, ADT, CHD, INF) and every line carries penalty 1508.25 (total 6033 / 4), the infant included. Expected one line per passenger type and the infant penalty per the fare rules (not equal to the adult).
