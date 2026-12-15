# 79637_TC-REISSUE-SEC-04 - TC-REISSUE-SEC-04 - Malformed bodies and wrong field types return a clean 400 with no stack trace or server detail

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-04; #66441 bug patterns: -
- **Verdict: PASS**
- Eligibility 400/400, Reshop 400/400, Reprice 400/400, Exchange 400/400
- PNRs: SFSBCX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | malformed: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / $: Expected start of a property name or value, but instead reached end of data. Path: $ |
| 2 | Eligibility | Security | wrong types: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |
| 3 | Reshop | Security | malformed: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / $: Expected start of a property name or value, but instead reached end of data. Path: $ |
| 4 | Reshop | Security | wrong types: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |
| 5 | Reprice | Security | malformed: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / $: Expected start of a property name or value, but instead reached end of data. Path: $ |
| 6 | Reprice | Security | wrong types: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |
| 7 | Exchange | Security | malformed: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / $: Expected start of a property name or value, but instead reached end of data. Path: $ |
| 8 | Exchange | Security | wrong types: clean 400, no stack trace or server detail | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1509 | 25e9a13a-a049-4ce4-b83b-db777a404488 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4960 | 0b20f08e-6631-4b7f-845e-f169d7121d51 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | ca4c0a67-fc11-451d-9cf3-d17777784f37 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41702 | 63c19917-9d72-4439-9b29-67247d6709bd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9236 | 3af0ff28-cd43-40f1-af58-1b2e06b06078 | 05_Retrieve_req_res.json |
| 6 | Eligibility_Malformed | POST api/v2/Reissue/Eligibility | 400 | 123 | 9ceeec13-fc19-4107-a6ee-8df1f0c249f8 | 06_Eligibility_Malformed_req_res.json |
| 7 | Eligibility_WrongTypes | POST api/v2/Reissue/Eligibility | 400 | 125 | 17e4c92f-a18c-4b66-8ef7-e45a016bfc17 | 07_Eligibility_WrongTypes_req_res.json |
| 8 | Reshop_Malformed | POST api/v2/Reissue/Reshop | 400 | 122 | e2642a3d-4d52-4d00-816c-ee111239551f | 08_Reshop_Malformed_req_res.json |
| 9 | Reshop_WrongTypes | POST api/v2/Reissue/Reshop | 400 | 120 | 5131d038-1b53-48bf-a5c8-a2ec9622edea | 09_Reshop_WrongTypes_req_res.json |
| 10 | Reprice_Malformed | POST api/v2/Reissue/Reprice | 400 | 120 | d625462e-8f53-4231-8739-681caa08566f | 10_Reprice_Malformed_req_res.json |
| 11 | Reprice_WrongTypes | POST api/v2/Reissue/Reprice | 400 | 118 | e9b2de46-955e-462e-9422-7a3dcaba5c88 | 11_Reprice_WrongTypes_req_res.json |
| 12 | Exchange_Malformed | POST api/v2/Reissue/Exchange | 400 | 120 | 516e0252-c62d-44b9-992b-3c907d734bc6 | 12_Exchange_Malformed_req_res.json |
| 13 | Exchange_WrongTypes | POST api/v2/Reissue/Exchange | 400 | 119 | e3f2ee6d-4dfa-495b-80c0-68ca1e0ea50c | 13_Exchange_WrongTypes_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFSBCX / gdsPNR "" (Book, UAE); tickets GF-722137052615(Booked)
- cleanup SFSBCX: Void 200 cid 7169918b-3aa6-4031-92b3-f927d28fa468 ["722137052615:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
