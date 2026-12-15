# 79613_TC-EXCHANGE-SEC-05 - TC-EXCHANGE-SEC-05 - Script payloads in responseId and selectedOfferId are not echoed in the error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-05; #66441 bug patterns: -
- **Verdict: FAIL**
- responseId 200, selectedOfferId 409
- PNRs: SEQGYN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | responseId: not echoed, rejected, no 5xx | FAIL | HTTP 200; echoed false |
| 2 | Exchange | Security | selectedOfferId: not echoed, rejected, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1194 | 3a61a601-942c-4497-80ac-cdc47b22d43e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5275 | 126a8678-ee9f-4ec0-aa0d-50bec08f1c79 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 186 | 6be72f43-e837-4511-89b7-2a6a75937196 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41320 | fff7bcee-da31-4e54-8330-4ea6cae36df9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10395 | 9ad16c41-26ab-4542-8fe8-69b94d3e398e | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10702 | 7609c037-d95f-41cd-a5ea-70697cff4134 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8108 | 3072fade-0a3d-4a71-b148-bf1f9b26f278 | 07_Reprice_req_res.json |
| 8 | Exchange_Script_responseId | POST api/v2/Reissue/Exchange | 200 | 36820 | 6e3e6d00-3448-4526-b357-14a63f6f661e | 08_Exchange_Script_responseId_req_res.json |
| 9 | Exchange_Script_selectedOfferId | POST api/v2/Reissue/Exchange | 409 | 222 | 19ba7b5b-ced8-43af-811c-8da9192b982c | 09_Exchange_Script_selectedOfferId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SEQGYN / gdsPNR "" (Book, UAE); tickets GF-722137052481(Booked)
- cleanup SEQGYN: first Void 409 (cid 73444e0b-347d-4ce0-a919-f27b488dd8a0), retry after 20 s 409 (cid bc77bbb9-942d-44b7-886c-9716499637bc)
- cleanup SEQGYN: Void 409 cid bc77bbb9-942d-44b7-886c-9716499637bc ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
