# 79636_TC-REISSUE-SEC-03 - TC-REISSUE-SEC-03 - Error bodies of every Reissue endpoint carry no raw supplier request or response

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-03; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409+raw/409+raw/409/409
- PNRs: OXIAKO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | error body has no OriginalSupplierRequest/Response | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.; raw true |
| 2 | Reshop | Security | error body has no OriginalSupplierRequest/Response | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available; raw true |
| 3 | Reprice | Security | error body has no OriginalSupplierRequest/Response | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue resh; raw false |
| 4 | Exchange | Security | error body has no OriginalSupplierRequest/Response | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue resh; raw false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1315 | c21ac1d4-6d35-49eb-a635-1480ff8b8e8f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4891 | 5cbbe4f1-0ebe-4594-9c22-5828e2c05949 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 0705e47f-a1e0-48a2-9be2-0ede5da078b3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42961 | 22c5e23d-5f35-426f-9182-65ed30ffc55b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9639 | 9a2a7ba7-f68f-4099-a0f3-4a09af82b65e | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 2858 | 4726d231-32d6-490e-a40d-a5d16e935c25 | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Reshop_ZZZ | POST api/v2/Reissue/Reshop | 409 | 9998 | 84459060-9e74-4a7e-9a82-9f021d7d3f0d | 07_Reshop_ZZZ_req_res.json |
| 8 | Reprice_UnknownIds | POST api/v2/Reissue/Reprice | 409 | 140 | 7a71e7e1-fe11-4aea-9941-6b937d32101f | 08_Reprice_UnknownIds_req_res.json |
| 9 | Exchange_UnknownIds | POST api/v2/Reissue/Exchange | 409 | 136 | 5df33562-63cc-4ed4-affc-fb577a35f234 | 09_Exchange_UnknownIds_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXIAKO / gdsPNR "" (Book, UAE); tickets GF-722137052607(Booked)
- cleanup OXIAKO: Void 200 cid 49dcbd8d-ca8f-4fdc-a256-05a2babba1cf ["722137052607:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
