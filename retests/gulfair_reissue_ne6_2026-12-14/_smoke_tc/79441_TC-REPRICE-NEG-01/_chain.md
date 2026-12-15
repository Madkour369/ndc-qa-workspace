# 79441_TC-REPRICE-NEG-01 - TC-REPRICE-NEG-01 - An unknown responseId is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYQEEE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | An unknown responseId is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 34888 | cae23f48-614b-4a50-a787-ab0874e3efc6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5999 | 8c6c384c-9506-47f0-8a57-fc15c2cbbc0e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 392 | d822bfa4-abb1-44ac-8ffc-7b993a79a4b5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39910 | d46d00bb-731e-465a-bb75-3f4a8ac8c69a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9562 | 93b0bd19-c482-43c5-be4d-d0eab842e1f1 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11212 | 1e73cc36-afe4-4be7-8b9e-dea70d4c9c0f | 06_Reshop_req_res.json |
| 7 | Reprice_NEG-01 | POST api/v2/Reissue/Reprice | 200 | 7962 | 613e4b85-66e3-42ba-8b99-668b3ab01f0a | 07_Reprice_NEG-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYQEEE / gdsPNR "" (Book, UAE); tickets GF-722137052219(Booked)
- cleanup OYQEEE: Void 200 cid a63b5c4c-a1ae-48cc-8a56-d68a18b1eccb ["722137052219:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
