# 79621_TC-ELIG-SEC-10 - TC-ELIG-SEC-10 - API key accepted only in the x-api-key header and never echoed

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-10; #66441 bug patterns: -
- **Verdict: PASS**
- 401/401/200
- PNRs: SJQEUU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | key sent as Authorization: Bearer (no x-api-key) -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 2 | Eligibility | Security | key sent in the JSON body (no header) -> 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |
| 3 | Eligibility | Security | x-api-key header accepted and key never echoed in any response | PASS | HTTP 200; echoed: false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3897 | 5a8a4ea5-05fe-4f0e-9447-ac7eb5409efb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4970 | 62df21aa-1d73-4434-b7c1-3c4019257b42 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | e46d34c4-9636-4f4c-8e72-f045a60d6235 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40658 | 6ba9ef7b-5e9d-4183-a771-c26b65d6dd4c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10140 | 262cbc3a-b08d-494b-aeb4-0230c12921b1 | 05_Retrieve_req_res.json |
| 6 | Eligibility_KeyAsBearer | POST api/v2/Reissue/Eligibility | 401 | 129 | 9a45ff09-3812-4128-8b89-1c425bd55289 | 06_Eligibility_KeyAsBearer_req_res.json |
| 7 | Eligibility_KeyInBody | POST api/v2/Reissue/Eligibility | 401 | 122 | 4879e30f-dc76-4299-87ca-80cfd5914c30 | 07_Eligibility_KeyInBody_req_res.json |
| 8 | Eligibility_KeyInHeader | POST api/v2/Reissue/Eligibility | 200 | 4724 | b44cc00c-b16f-4a67-987f-2e706de35cb3 | 08_Eligibility_KeyInHeader_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF505 DXB-BAH 2027-01-13T12:50:00
- PNR SJQEUU / gdsPNR "" (Book, UAE); tickets GF-722137052736(Booked)
- Query-string variant not sent on purpose: it would place the real key in URLs and server access logs.
- cleanup SJQEUU: Void 200 cid cc5be1b8-4eba-4303-82be-097821410db3 ["722137052736:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
