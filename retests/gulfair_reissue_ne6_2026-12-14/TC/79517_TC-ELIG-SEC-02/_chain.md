# 79517_TC-ELIG-SEC-02 - TC-ELIG-SEC-02 - Eligibility with an invalid x-api-key returns 401

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header
- PNRs: OYFVFM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | random x-api-key -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1322 | b7d9ac34-124c-4a53-9f74-8d348eb3fdf5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5151 | ee273641-f333-4f82-9fff-373affd5f209 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | 85d6291d-0bde-4846-bcdd-76c2ce9681f1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42248 | ebc862e2-cec8-4034-afaa-d8115c9728eb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9183 | 4418e94a-99cf-4835-9c49-9a55911c8d2b | 05_Retrieve_req_res.json |
| 6 | Eligibility_InvalidApiKey | POST api/v2/Reissue/Eligibility | 401 | 124 | b6c9b7d2-ea94-48c0-83e4-81976de40501 | 06_Eligibility_InvalidApiKey_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFVFM / gdsPNR "" (Book, UAE); tickets GF-722137052539(Booked)
- cleanup OYFVFM: Void 200 cid 3814d666-2a09-4b05-99cd-d6eb85685374 ["722137052539:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
