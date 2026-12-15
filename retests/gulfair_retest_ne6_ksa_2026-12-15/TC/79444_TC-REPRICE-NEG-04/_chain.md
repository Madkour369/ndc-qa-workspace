# 79444_TC-REPRICE-NEG-04 - TC-REPRICE-NEG-04 - An offerId from one Reshop combined with the responseId of another Reshop is handled (rejected)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RXTEYR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | mixed ids rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1497 | 3d83bcc0-8beb-4f48-a80e-7dafa8843117 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5540 | 261bd352-4700-4ea0-bfe0-0eecc2cbe48a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 177 | c527042c-6e74-4e8f-83b0-d2e94f21418d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41644 | fc0a6fd8-05dc-4f6d-9266-a3f5f09992e2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11870 | 167e693b-0fdb-4048-9ead-8cef356e8b78 | 05_Retrieve_req_res.json |
| 6 | Reshop_A_D+37 | POST api/v2/Reissue/Reshop | 200 | 10884 | d47d5c25-f2e2-45de-b469-59321e027301 | 06_Reshop_A_D+37_req_res.json |
| 7 | Reshop_B_D+41 | POST api/v2/Reissue/Reshop | 200 | 10877 | 7dce2707-e955-4269-8fa7-650a1e2ee545 | 07_Reshop_B_D+41_req_res.json |
| 8 | Reprice_ResponseB_OfferA | POST api/v2/Reissue/Reprice | 200 | 8309 | 4ddeaceb-b84c-47a8-8f7b-c4acf862b88d | 08_Reprice_ResponseB_OfferA_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXTEYR / gdsPNR "" (Book, KSA); tickets GF-722137053885(Booked)
- cleanup RXTEYR: Void 200 cid ffeb3cd3-3b37-4c4d-be4c-22472243c8fb ["722137053885:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
