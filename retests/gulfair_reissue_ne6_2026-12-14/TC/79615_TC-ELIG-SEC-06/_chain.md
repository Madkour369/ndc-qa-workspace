# 79615_TC-ELIG-SEC-06 - TC-ELIG-SEC-06 - Control, bidirectional and oversized characters in identifiers are rejected without a server error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-06; #66441 bug patterns: -
- **Verdict: PASS**
- control 400, bidi 400, oversized 400
- PNRs: SBUOKK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | control pnr rejected (4xx, no 5xx) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / RegularExpressionValidator: PNR must be 5 to 8 alphanumeric characters. |
| 2 | Eligibility | Security | bidi pnr rejected (4xx, no 5xx) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / RegularExpressionValidator: PNR must be 5 to 8 alphanumeric characters. |
| 3 | Eligibility | Security | oversized pnr rejected (4xx, no 5xx) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1400 | 188044fb-af75-4ac3-b47d-d2ad6567b093 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5228 | ed5083d9-d689-4c46-afd9-82af32530e78 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | 19ed684a-de3f-450d-b2d9-1ac50a4406fe | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41592 | 0ea0db5c-4477-4501-9444-bb99fc31009b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9569 | a8060f7e-fc80-487d-a3e9-48d8a0f7c987 | 05_Retrieve_req_res.json |
| 6 | Eligibility_control_pnr | POST api/v2/Reissue/Eligibility | 400 | 130 | 997712c7-6495-4310-b633-2474cf2ee930 | 06_Eligibility_control_pnr_req_res.json |
| 7 | Eligibility_bidi_pnr | POST api/v2/Reissue/Eligibility | 400 | 130 | 16915755-4565-44c5-bd1e-7f2e9bca0e82 | 07_Eligibility_bidi_pnr_req_res.json |
| 8 | Eligibility_oversized_pnr | POST api/v2/Reissue/Eligibility | 400 | 239 | 75e8ee1a-01ce-4849-ac90-f16f2cc5b68a | 08_Eligibility_oversized_pnr_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBUOKK / gdsPNR "" (Book, UAE); tickets GF-722137052478(Booked)
- cleanup SBUOKK: Void 200 cid 971f6b71-1722-499b-acb8-7b3f2a92cf2b ["722137052478:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
