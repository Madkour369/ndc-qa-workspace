# 79631_TC-ELIG-SEC-08 - TC-ELIG-SEC-08 - Error for an unknown PNR equals the error for a real PNR with wrong credentials (no existence oracle)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: PHVHRP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | same status and error code for both | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1259 | eca1d6b9-d389-41fc-aebe-21161fc710dd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5130 | 9bb1ea17-630e-4f87-b52a-f75caad6f3b8 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 758fad44-7625-4b0f-91a3-c6cb16b34504 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41133 | 25222b14-7d48-4cac-b49e-83cf7190c9bb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10043 | d6537e3a-2e8a-4f71-8210-dc442ef3f5af | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 2801 | 316eb8d5-2c12-43f1-9691-a549a8492d33 | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Eligibility_RealPnr_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 136 | 7acfde66-2280-45f4-8126-0c36b0f69e0f | 07_Eligibility_RealPnr_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PHVHRP / gdsPNR "" (Book, UAE); tickets GF-722137053595(Booked)
- cleanup PHVHRP: Void 200 cid da554a2b-daf4-423b-b531-75b044387d19 ["722137053595:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
