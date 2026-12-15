# 79632_TC-RESHOP-SEC-12 - TC-RESHOP-SEC-12 - Error for an unknown PNR equals the error for a real PNR with a wrong bookingToken

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-12; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/400
- PNRs: OYSEPG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | same status and error code | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong token: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1279 | bd1bef17-88ae-412d-931d-157be02fc7db | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5063 | 74117417-d65b-4865-abec-6959eb728f48 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 157 | 40b07fd5-196c-4ada-9dcb-2d7223866867 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43684 | 4b3b03ba-7d1c-4530-9809-2ffae2ba0ccf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9195 | 6003cc53-89df-43e0-8705-babe4959fd00 | 05_Retrieve_req_res.json |
| 6 | Reshop_UnknownPnr | POST api/v2/Reissue/Reshop | 409 | 3045 | 9731bb3d-fd7f-40a1-8632-13993ec8c89b | 06_Reshop_UnknownPnr_req_res.json |
| 7 | Reshop_RealPnr_WrongToken | POST api/v2/Reissue/Reshop | 400 | 132 | 81fb3102-5ca4-4a74-aa54-ac974f8eba64 | 07_Reshop_RealPnr_WrongToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYSEPG / gdsPNR "" (Book, UAE); tickets GF-722137052485(Booked)
- cleanup OYSEPG: Void 200 cid b6a98be8-5249-48e3-9903-e02496326670 ["722137052485:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
