# 79518_TC-ELIG-SEC-03 - TC-ELIG-SEC-03 - Eligibility with a missing or invalid Client-Id returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: SGIIXQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | Client-Id removed -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Eligibility | Security | Client-Id "Unknown-Client" -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1471 | 6a05f597-31dd-42b8-a7c8-c307130086b5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5216 | d230c0ae-d29d-46cb-b72a-289b5cb0bf28 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 19b5be78-5d61-4a2e-905e-77da5bb00e43 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42273 | dd536083-cdf7-4ec1-9fcc-2055afd692f8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10866 | 7eb8e5b0-435e-49c8-8e83-922c8a876eb4 | 05_Retrieve_req_res.json |
| 6 | Eligibility_NoClientId | POST api/v2/Reissue/Eligibility | 401 | 135 | 54f0e2ad-f2a6-4467-a1fd-985afffcec18 | 06_Eligibility_NoClientId_req_res.json |
| 7 | Eligibility_UnknownClientId | POST api/v2/Reissue/Eligibility | 401 | 137 | 120798cb-da73-4da3-ae92-582ac2326c83 | 07_Eligibility_UnknownClientId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SGIIXQ / gdsPNR "" (Book, UAE); tickets GF-722137052422(Booked)
- cleanup SGIIXQ: Void 200 cid ee5cc0e6-7fb2-41e7-8510-6c3d118e0f4b ["722137052422:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
