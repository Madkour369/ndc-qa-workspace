# 79627_TC-REPRICE-SEC-05 - TC-REPRICE-SEC-05 - Extra client-supplied fields on Reprice are ignored and cannot change the quote

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REPRICE-SEC-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYCRAN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Security | quote unchanged (or extras rejected) | PASS | HTTP 200; payable 0 -> 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1291 | 06b2fd4e-c116-4e0d-a57b-7b84e532411f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5165 | 62e483d8-3c9c-4d5c-8c28-a2c918640717 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | f3b3fb82-ba3f-43e8-8330-a072fbf7c90b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39139 | da12ce44-48ab-426b-9436-9dc1696365b0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9186 | 401af4cf-d3fa-421b-8ee4-e71da9f94ae1 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10382 | b5b5a141-b71e-465c-9fd5-8f834e587b21 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8115 | 2fa0a68f-e71c-411a-ae31-10d0a8a85734 | 07_Reprice_req_res.json |
| 8 | Reprice_WithClientPrices | POST api/v2/Reissue/Reprice | 200 | 8150 | f9a4d603-2413-4fb7-a6ee-5f5e18050a75 | 08_Reprice_WithClientPrices_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYCRAN / gdsPNR "" (Book, UAE); tickets GF-722137052617(Booked)
- cleanup OYCRAN: Void 200 cid 3d3bc32f-46ef-41fe-98ef-233f9c6fa5fa ["722137052617:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
