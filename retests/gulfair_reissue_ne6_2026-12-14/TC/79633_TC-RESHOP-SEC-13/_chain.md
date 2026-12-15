# 79633_TC-RESHOP-SEC-13 - TC-RESHOP-SEC-13 - Odd credentialsSelector values never fall back to another selector

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-13; #66441 bug patterns: -
- **Verdict: PASS**
- "uae" 200, " UAE" 200, "UAE,KSA" 409, "UAE\u0000" 400, "KSA" 409
- PNRs: OYHJBH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | selector "uae": rejected, or served in the booking currency AED only | PASS | HTTP 200; currencies AED |
| 2 | Reshop | Security | selector " UAE": rejected, or served in the booking currency AED only | PASS | HTTP 200; currencies AED |
| 3 | Reshop | Security | selector "UAE,KSA": rejected, or served in the booking currency AED only | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.; currencies - |
| 4 | Reshop | Security | selector "UAE\u0000": rejected, or served in the booking currency AED only | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI; currencies - |
| 5 | Reshop | Security | selector "KSA": rejected, or served in the booking currency AED only | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.; currencies - |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1360 | a9e58d51-2bf6-4c98-bf51-c44a5375384e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5056 | 80e7f094-e417-4b68-a931-37509bee578f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | b7a4139b-97d9-427a-a411-c1da50f3f648 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39306 | 9a5d78b7-7b09-4bde-9ba0-8fc29a8a8dfd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8503 | dfb66674-7aea-465c-ba5b-4c4d2538bd19 | 05_Retrieve_req_res.json |
| 6 | Reshop_Selector__uae_ | POST api/v2/Reissue/Reshop | 200 | 10356 | f18b3be8-202c-47e0-9623-f3b0f3435251 | 06_Reshop_Selector__uae__req_res.json |
| 7 | Reshop_Selector__UAE_ | POST api/v2/Reissue/Reshop | 200 | 10594 | 210fcaa1-4d8b-410a-a7ad-165c55676665 | 07_Reshop_Selector__UAE__req_res.json |
| 8 | Reshop_Selector__UAE_KSA_ | POST api/v2/Reissue/Reshop | 409 | 1751 | bc4ea0c7-af96-45b5-8688-1978e47b8391 | 08_Reshop_Selector__UAE_KSA__req_res.json |
| 9 | Reshop_Selector__UAE_u0000_ | POST api/v2/Reissue/Reshop | 400 | 132 | 158a4e27-670c-444c-a203-8a90860b86b0 | 09_Reshop_Selector__UAE_u0000__req_res.json |
| 10 | Reshop_Selector__KSA_ | POST api/v2/Reissue/Reshop | 409 | 2035 | aaa71978-5a9e-4815-a30e-5691fb557256 | 10_Reshop_Selector__KSA__req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHJBH / gdsPNR "" (Book, UAE); tickets GF-722137052713(Booked)
- cleanup OYHJBH: Void 200 cid 3df3af23-e47e-48b3-b5a3-89b22537ac7a ["722137052713:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
