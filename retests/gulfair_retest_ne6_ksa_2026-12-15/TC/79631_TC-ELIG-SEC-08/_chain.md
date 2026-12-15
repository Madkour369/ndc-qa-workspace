# 79631_TC-ELIG-SEC-08 - TC-ELIG-SEC-08 - Error for an unknown PNR equals the error for a real PNR with wrong credentials (no existence oracle)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-ELIG-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: PGOCKQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | same status and error code for both | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1240 | 27e5f18e-0752-4552-9fde-21d82e693a78 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5277 | 55aee1f8-7421-4c46-8d88-e3d20a77b660 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 183a9558-2e32-4c36-a7f5-8d31c4d2e590 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39030 | 3a84ddcf-5578-4f7b-99f9-fef2aa36d60e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11831 | ec101793-884d-4bad-9d6c-4c23a2d1d9fe | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 4434 | c207ea10-f543-4dfb-a863-c3575cf4fa4d | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Eligibility_RealPnr_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 135 | 4af7a354-f550-4753-8662-639b1de58c7e | 07_Eligibility_RealPnr_WrongToken_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PGOCKQ / gdsPNR "" (Book, KSA); tickets GF-722137053886(Booked)
- cleanup PGOCKQ: Void 200 cid 371f8b99-bd57-4274-80d5-c18585a57f7a ["722137053886:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
