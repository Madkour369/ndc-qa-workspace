# 79611_TC-RESHOP-SEC-07 - TC-RESHOP-SEC-07 - Script payloads in pnr, gdsPNR, bookingToken, supplier and credentialsSelector are not echoed in the error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-07; #66441 bug patterns: -
- **Verdict: PASS**
- pnr 400, gdsPNR 200, bookingToken 400, supplier 400, credentialsSelector 400
- PNRs: SDZKIH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | pnr: not echoed, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters; echoed false |
| 2 | Reshop | Security | gdsPNR: not echoed, no server error | PASS | HTTP 200; echoed false |
| 3 | Reshop | Security | bookingToken: not echoed, no server error | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider.; echoed false |
| 4 | Reshop | Security | supplier: not echoed, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.Supplier. Path: $.supplier / LineNumber: 0 / BytePositionInLine: 39.; echoed false |
| 5 | Reshop | Security | credentialsSelector: not echoed, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2339 | 79fe619a-3ab8-4846-8a2e-c86b080ae0b4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4984 | 35dd4a12-ad39-42eb-a1fa-f3538d23ca07 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | c169d094-f645-47d4-9744-0c345c2dd538 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39439 | 10f95942-3e8e-4893-b140-c7470fed11d4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10318 | 36adbef3-efbe-4690-a96b-49057803946f | 05_Retrieve_req_res.json |
| 6 | Reshop_Script_pnr | POST api/v2/Reissue/Reshop | 400 | 131 | c75d7353-34ff-4ade-8525-003639d229d0 | 06_Reshop_Script_pnr_req_res.json |
| 7 | Reshop_Script_gdsPNR | POST api/v2/Reissue/Reshop | 200 | 12702 | 69ab372c-cf07-4f81-a13b-4f7f516a0237 | 07_Reshop_Script_gdsPNR_req_res.json |
| 8 | Reshop_Script_bookingToken | POST api/v2/Reissue/Reshop | 400 | 138 | f49223fc-fb5a-4e24-ba7f-68f76878f0c1 | 08_Reshop_Script_bookingToken_req_res.json |
| 9 | Reshop_Script_supplier | POST api/v2/Reissue/Reshop | 400 | 125 | d683ace0-15f3-40f1-87b8-5fcc9a470141 | 09_Reshop_Script_supplier_req_res.json |
| 10 | Reshop_Script_credentialsSelector | POST api/v2/Reissue/Reshop | 400 | 128 | 43d9135a-7c2d-4426-8393-aee73f8fbcc2 | 10_Reshop_Script_credentialsSelector_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SDZKIH / gdsPNR "" (Book, UAE); tickets GF-722137052604(Booked)
- cleanup SDZKIH: Void 200 cid 36a7ecf9-fb9a-4c0e-bc3b-35ad4897058c ["722137052604:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
