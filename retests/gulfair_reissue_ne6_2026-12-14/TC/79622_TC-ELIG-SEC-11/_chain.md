# 79622_TC-ELIG-SEC-11 - TC-ELIG-SEC-11 - The 401 for a wrong key gives no hint of how close the key is

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-11; #66441 bug patterns: -
- **Verdict: PASS**
- 401/401/401
- PNRs: OYUMCF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | every wrong key -> 401 with the same body | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1449 | fe7e163f-8194-4ddb-ab44-5eb9097ed28c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5038 | 2074919b-9d10-426f-be06-c0ab692bb506 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 221 | a345d6a5-b9f9-4e91-a658-212f2d30c508 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41643 | 0829095d-b68a-49c6-bf92-7f9b69eb09d1 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9753 | 64f2d647-cfab-406f-b6ab-2f881e1fa235 | 05_Retrieve_req_res.json |
| 6 | Eligibility_WrongKey_random32 | POST api/v2/Reissue/Eligibility | 401 | 128 | bb31f65a-3890-4351-add9-a803827bad80 | 06_Eligibility_WrongKey_random32_req_res.json |
| 7 | Eligibility_WrongKey_short | POST api/v2/Reissue/Eligibility | 401 | 131 | e4f12150-f6b6-494e-b618-d2b84b3f2f1c | 07_Eligibility_WrongKey_short_req_res.json |
| 8 | Eligibility_WrongKey_random64 | POST api/v2/Reissue/Eligibility | 401 | 133 | 75a70ba9-5c0a-40d8-903c-e42439485c70 | 08_Eligibility_WrongKey_random64_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYUMCF / gdsPNR "" (Book, UAE); tickets GF-722137052488(Booked)
- cleanup OYUMCF: Void 200 cid 21c621e3-edd0-4ba4-bf2b-9e81bccb9005 ["722137052488:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
