# 79632_TC-RESHOP-SEC-12 - TC-RESHOP-SEC-12 - Error for an unknown PNR equals the error for a real PNR with a wrong bookingToken

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-12; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: RYBBSG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | same status and error code | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong token: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1769 | 826e9fdc-130e-4274-a043-3efdf1ddd2bf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5043 | fefbdc12-d842-40f1-a24c-0ecc2a5cf403 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 155 | 19b2c153-e0e6-4c96-90ec-c3608c6eb9da | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40207 | 9a3cf637-9b56-4bd5-910f-e5041b64eac4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9967 | 9a1176c7-6652-411e-a0e9-ac05705f81a1 | 05_Retrieve_req_res.json |
| 6 | Reshop_UnknownPnr | POST api/v2/Reissue/Reshop | 409 | 2346 | 0bc2a418-ef5e-40d2-94be-2fe9398ac053 | 06_Reshop_UnknownPnr_req_res.json |
| 7 | Reshop_RealPnr_WrongToken | POST api/v2/Reissue/Reshop | 400 | 133 | fc157cc2-60e2-4aaf-9ec3-3cac449508ac | 07_Reshop_RealPnr_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYBBSG / gdsPNR "" (Book, UAE); tickets GF-722137053495(Booked)
- cleanup RYBBSG: Void 200 cid 2e6b82b3-d103-4fd1-9cc4-a4929d9232cc ["722137053495:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
