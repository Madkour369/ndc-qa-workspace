# 79632_TC-RESHOP-SEC-12 - TC-RESHOP-SEC-12 - Error for an unknown PNR equals the error for a real PNR with a wrong bookingToken

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-RESHOP-SEC-12; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: RSYPTA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | same status and error code | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong token: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1413 | 33649958-f6a0-4da2-b196-e7e40afd9c84 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5483 | ed3dcd95-5f85-4d8d-bb16-f3642f4bbc27 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 182 | 0fc9b1df-a74e-41b8-b0a0-1681e63f620e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41330 | f0d3f9cf-efaf-494e-8661-2b9ecbe9cca9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10725 | 956045cd-116f-465b-96dd-dc54e827e32d | 05_Retrieve_req_res.json |
| 6 | Reshop_UnknownPnr | POST api/v2/Reissue/Reshop | 409 | 3683 | 7d71f833-560a-4a7d-a813-56db0324631f | 06_Reshop_UnknownPnr_req_res.json |
| 7 | Reshop_RealPnr_WrongToken | POST api/v2/Reissue/Reshop | 400 | 175 | b1044798-9a53-4130-9ac2-7b2f3bccb39e | 07_Reshop_RealPnr_WrongToken_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RSYPTA / gdsPNR "" (Book, KSA); tickets GF-722137054041(Booked)
- cleanup RSYPTA: Void 200 cid 8801e630-733f-40c6-9251-db1ae1d91121 ["722137054041:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
