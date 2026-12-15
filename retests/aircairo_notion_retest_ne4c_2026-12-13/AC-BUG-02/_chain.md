# AC-BUG-02 - Error responses return the raw supplier request/response (OriginalSupplierRequest/Response) including the TPConnects security header

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- 3 error responses (3 supplier 409), 2 with OriginalSupplierRequest/Response, 2 with security-header data. HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Supplier Error - UNABLE TO PROCESS SHOPPING: NO ITINERARY FOUND FO ; HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Supplier Error - UNABLE TO PROCESS SHOPPING: No available flight f ; HTTP 200 ; HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was
- PNRs: 94IZ6M (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5d9e9e4d-671a-482a-a513-f583258e087b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4fa474ef-f470-4b02-8818-87939f4c7f15 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | affbff39-cd97-41b0-af93-431192581fa8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 16c61b0c-5992-47be-ba89-4c1dfd8f8fd8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 97ac9ba2-99cf-4320-8199-65ff2c1128c5 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | d1e64b1f-d588-4273-81ce-2c4c8d571520 | 06_Eligibility_req_res.json |
| 7 | Reshop_UnknownOrigin_ZZZ | POST api/v2/Reissue/Reshop | 409 | 1f95a59b-b9e9-45bc-841f-e25d89e19baf | 07_Reshop_UnknownOrigin_ZZZ_req_res.json |
| 8 | Reshop_Date_D+355 | POST api/v2/Reissue/Reshop | 409 | 0454de1d-02e2-4d9d-97ee-bf6c6891cb9e | 08_Reshop_Date_D+355_req_res.json |
| 9 | Reshop_UnservedRoute_CAI-CDG | POST api/v2/Reissue/Reshop | 200 | f62533a6-c655-4503-883f-19a12d9c5ce3 | 09_Reshop_UnservedRoute_CAI-CDG_req_res.json |
| 10 | Reshop_Valid | POST api/v2/Reissue/Reshop | 200 | 0f5aaf7d-2504-4228-85f3-0a60b1fa7e0e | 10_Reshop_Valid_req_res.json |
| 11 | Reprice_InvalidOfferId | POST api/v2/Reissue/Reprice | 409 | 89c36de3-5ea2-45a5-9088-469d9ce0dd84 | 11_Reprice_InvalidOfferId_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94IZ6M / gdsPNR 
- 1f95a59b-b9e9-45bc-841f-e25d89e19baf: HTTP 409 [OriginalSupplier* present]; 0454de1d-02e2-4d9d-97ee-bf6c6891cb9e: HTTP 409 [OriginalSupplier* present]; 89c36de3-5ea2-45a5-9088-469d9ce0dd84: HTTP 409
- cleanup 94IZ6M: Void 200 cid 4777263c-5cec-4113-930b-b1ebc574b4d4; tickets after: none; VOIDED
