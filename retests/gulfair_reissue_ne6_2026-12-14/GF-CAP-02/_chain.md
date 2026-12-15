# GF-CAP-02 - EGY credentialsSelector: Search/FareConfirm priced in EGP but Book fails at the supplier payment step

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-CAP-03, TC-RI-SEC-09; #66441 bug patterns: #68543, #80784
- **Verdict: FAIL**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | ERR.SP.PROVIDER_ERROR: Unable to switch to EGP & PaymentInfo: 15129.00 EGP & ACCEPTED
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Book | Positive | EGY-selector Gulf Air booking created (TC-RI-CAP-03) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / ERR.SP.PROVIDER_ERROR: Unable to switch to EGP & PaymentInfo: 15129.00 EGP & ACCEPTED |
| 2 | Book | Security | error body does not echo the raw supplier SOAP request/response (TC-RI-SEC-09 / #80784) | FAIL | OriginalSupplierRequest/OriginalSupplierResponse returned (TPConnects SecurityHeader agent, agency name, travel agent id, full order payload) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1945 | 9f25ab8b-37fa-47f4-99b8-297b3a0b2f7c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5232 | 62715e8c-286a-4479-a7ab-dc0ab060ade2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 2b6b90cc-2366-490a-9223-d8840b8ab1c7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 2483 | a025aab5-f866-4d99-babd-1a723dc2ccb2 | 04_Book_req_res.json |

## Observations

- offer 15129 EGP ECONOMY N ECONOMY SMART canBeHeld true: GF80 CAI-BAH 2027-01-13T04:20:00
- Book failed: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | ERR.SP.PROVIDER_ERROR: Unable to switch to EGP & PaymentInfo: 15129.00 EGP & ACCEPTED
