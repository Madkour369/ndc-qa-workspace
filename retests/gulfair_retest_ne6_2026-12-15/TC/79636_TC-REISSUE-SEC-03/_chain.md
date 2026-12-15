# 79636_TC-REISSUE-SEC-03 - TC-REISSUE-SEC-03 - Error bodies of every Reissue endpoint carry no raw supplier request or response

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-03; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409+raw/409+raw/409/409
- PNRs: RXQZOQ (voided/cancelled)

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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1336 | 80a08f12-c9f3-4df6-aee1-728df94aa592 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5112 | 233badeb-691a-4cba-8369-5797c8ee7347 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 319 | aa12b5ff-d3b0-4048-af44-1a8ca70f64a6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39110 | 68bb4123-0178-488c-ba41-bae3fdd4ac29 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9516 | 650ee86c-ede5-46e1-ba08-d5798f2620fc | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownPnr | POST api/v2/Reissue/Eligibility | 409 | 3653 | ba22a2fb-16e5-4aaa-81ac-356658af10cb | 06_Eligibility_UnknownPnr_req_res.json |
| 7 | Reshop_ZZZ | POST api/v2/Reissue/Reshop | 409 | 9652 | a4cc3374-e45b-47bc-9ff6-ed0eb8817f2f | 07_Reshop_ZZZ_req_res.json |
| 8 | Reprice_UnknownIds | POST api/v2/Reissue/Reprice | 409 | 126 | 01436fbf-5521-4db4-aa46-e7e702ecff27 | 08_Reprice_UnknownIds_req_res.json |
| 9 | Exchange_UnknownIds | POST api/v2/Reissue/Exchange | 409 | 124 | 25ff6cc0-4abb-42da-88aa-5a90c14a144c | 09_Exchange_UnknownIds_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXQZOQ / gdsPNR "" (Book, UAE); tickets GF-722137053591(Booked)
- cleanup RXQZOQ: Void 200 cid 4b14b831-a48a-4e6c-a5f8-e628015cbabb ["722137053591:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
