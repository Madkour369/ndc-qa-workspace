# 79614_TC-RESHOP-SEC-08 - TC-RESHOP-SEC-08 - CR/LF header-injection payloads in string fields do not create response headers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-08; #66441 bug patterns: -
- **Verdict: PASS**
- pnr 400, credentialsSelector 400
- PNRs: OXUUGO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | pnr: no injected response header, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters; response headers content-encoding,content-type,correlationid,date,server,transfer-encoding,vary |
| 2 | Reshop | Security | credentialsSelector: no injected response header, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI; response headers content-encoding,content-type,correlationid,date,server,transfer-encoding,vary |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1360 | 7705997c-76b8-4d0e-8ff6-5f6fa78aa7a6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4958 | ef5b28a6-dc9c-47b5-b652-d17486fe30c5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 224 | a1004c44-1173-40cb-930a-bea47d277fbd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43702 | c08665c3-fa06-4dc7-bc0c-f6a91fe3a4a3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9509 | 1755d4f1-26b4-4a0b-93da-9136372c69cc | 05_Retrieve_req_res.json |
| 6 | Reshop_CRLF_pnr | POST api/v2/Reissue/Reshop | 400 | 127 | 6ffd9b3e-e9f3-45a0-9a0e-3f571e724073 | 06_Reshop_CRLF_pnr_req_res.json |
| 7 | Reshop_CRLF_credentialsSelector | POST api/v2/Reissue/Reshop | 400 | 127 | b3f965e1-17b7-4f60-b3a0-d92dcd24acc5 | 07_Reshop_CRLF_credentialsSelector_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXUUGO / gdsPNR "" (Book, UAE); tickets GF-722137052600(Booked)
- cleanup OXUUGO: Void 200 cid 89ed110d-0b3a-40d7-a962-6e6ad2fcbb81 ["722137052600:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
