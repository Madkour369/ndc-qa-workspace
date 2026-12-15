# AC-BUG-11 - Unknown airport code (ZZZ/XXX) returns a supplier 409 instead of a 400 validation error

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- ZZZ → HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Supplier Error - UNABLE TO PROCESS SHOPPING: NO ITINERARY FOUND FOR REQUESTED SEGMENT 1; XXX → HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Supplier Error - UNABLE TO PROCESS SHOPPING: NO ITINERARY FOUND FOR REQUESTED SEGMENT 1
- PNRs: 94L38P (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | c3956e41-1e2b-49d0-bcf8-8f20867468ea | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 62893afe-1a25-4ed3-95c8-45eebaf9dcbf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 05a56ac6-fbb3-4757-98aa-a6cc53c67891 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 2585de13-b614-4472-aba9-c99438ea893f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | ecfae7a3-5c7b-47d1-b464-5fe4b9ab34c8 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 26b5861e-24cf-40b4-bad1-5a33e2ca8bbb | 06_Eligibility_req_res.json |
| 7 | Reshop_Origin_ZZZ | POST api/v2/Reissue/Reshop | 409 | 8f580137-d79b-4ef1-938a-07af082df67d | 07_Reshop_Origin_ZZZ_req_res.json |
| 8 | Reshop_Origin_XXX | POST api/v2/Reissue/Reshop | 409 | e28d6284-b23c-42ec-b141-88cbdb29853a | 08_Reshop_Origin_XXX_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94L38P / gdsPNR 
- cleanup 94L38P: Void 200 cid d2c92282-97a3-4889-bad8-4a76125ee3b0; tickets after: none; VOIDED
