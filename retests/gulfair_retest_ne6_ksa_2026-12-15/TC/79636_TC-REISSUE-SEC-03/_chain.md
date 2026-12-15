# 79636_TC-REISSUE-SEC-03 - TC-REISSUE-SEC-03 - Error bodies of every Reissue endpoint carry no raw supplier request or response

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-REISSUE-SEC-03; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409+raw/409+raw/409/409
- PNRs: RQOOFP (voided/cancelled)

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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1231 | 47da6f3f-1680-403e-a831-16d3fa5ff97f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5428 | efe640cd-f5d7-492c-80be-44629c989df6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 83994fcf-3fbe-4fba-bb24-1a51177201a2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39268 | d74e03ec-aafb-4a85-b21c-54deda6c669d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10053 | 93c2a7c9-7cc1-4625-a010-477597aa103a | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 2822 | b6df226d-b867-40cf-be04-b860282f071d | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Reshop_ZZZ | POST api/v2/Reissue/Reshop | 409 | 12824 | 6fcb09af-8a45-4f85-8582-5695b10670cc | 07_Reshop_ZZZ_req_res.json |
| 8 | Reprice_UnknownIds | POST api/v2/Reissue/Reprice | 409 | 126 | fcbbcc1c-a84e-4116-95d5-89ddd68e897d | 08_Reprice_UnknownIds_req_res.json |
| 9 | Exchange_UnknownIds | POST api/v2/Reissue/Exchange | 409 | 131 | 3f3b33fe-8130-46e8-8fb7-58edc0ab6f3e | 09_Exchange_UnknownIds_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RQOOFP / gdsPNR "" (Book, KSA); tickets GF-722137054037(Booked)
- cleanup RQOOFP: Void 200 cid 3f1d6502-7975-40c8-a44f-6380092bafb3 ["722137054037:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
