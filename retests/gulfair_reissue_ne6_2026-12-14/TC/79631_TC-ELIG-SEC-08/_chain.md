# 79631_TC-ELIG-SEC-08 - TC-ELIG-SEC-08 - Error for an unknown PNR equals the error for a real PNR with wrong credentials (no existence oracle)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: SBVPKJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | same status and error code for both | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1416 | 77a8ec67-9876-4308-bc82-4cc5358388a7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5284 | d87ec3a6-1c4e-4954-9231-0dfa7f4bd9a0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | bdc1d664-b1be-49e9-ae47-7a1a096b879a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39304 | 555b3369-2ea6-41d6-abb6-e608d5a0e56d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9681 | f2341b9e-43c8-4101-9cd7-ffcc05a22ff7 | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 2003 | 8913c83a-3704-486e-8a59-b465007b204c | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Eligibility_RealPnr_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 144 | 1f34bd32-46bc-4482-8488-94dab72d8b27 | 07_Eligibility_RealPnr_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBVPKJ / gdsPNR "" (Book, UAE); tickets GF-722137052602(Booked)
- cleanup SBVPKJ: Void 200 cid 4e5b9825-41ea-49bc-99aa-823b91d32b9c ["722137052602:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
