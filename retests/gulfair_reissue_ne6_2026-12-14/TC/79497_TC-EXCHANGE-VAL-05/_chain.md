# 79497_TC-EXCHANGE-VAL-05 - TC-EXCHANGE-VAL-05 - Empty-string responseId and selectedOfferId are rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-05; #66441 bug patterns: -
- **Verdict: PASS**
- responseId 400, selectedOfferId 400
- PNRs: OYYMUP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | empty responseId rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. |
| 2 | Exchange | Validation | empty selectedOfferId rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1453 | b75115d6-098f-41e6-8027-f089cb810c50 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4972 | f4998bf0-c20e-44c1-96e7-cc6a1ac43092 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | 8d2cb549-1809-40d7-b167-6e26890fcaa9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40165 | cedb4a3b-74c7-46e1-8609-0c39287b3754 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12157 | 1a282cbd-7525-443b-acd1-46a794e3e7f4 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10222 | 94f31500-1f42-4a10-a2d6-1a249c552ef1 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7640 | 5ecbe522-4a8d-47c5-8da6-a84df6743608 | 07_Reprice_req_res.json |
| 8 | Exchange_Empty_responseId | POST api/v2/Reissue/Exchange | 400 | 155 | 6fe0b680-3883-41ae-b2e4-36e78d2f8f7e | 08_Exchange_Empty_responseId_req_res.json |
| 9 | Exchange_Empty_selectedOfferId | POST api/v2/Reissue/Exchange | 400 | 121 | 09f665e0-ae9c-45dd-a17a-282f484c25f5 | 09_Exchange_Empty_selectedOfferId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYYMUP / gdsPNR "" (Book, UAE); tickets GF-722137052390(Booked)
- cleanup OYYMUP: Void 200 cid a7c47dae-6a95-42d5-823a-4c16f6713c51 ["722137052390:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
