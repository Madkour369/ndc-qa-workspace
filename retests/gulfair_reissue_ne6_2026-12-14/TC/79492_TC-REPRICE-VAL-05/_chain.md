# 79492_TC-REPRICE-VAL-05 - TC-REPRICE-VAL-05 - Empty-string responseId and selectedOfferId are rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REPRICE-VAL-05; #66441 bug patterns: -
- **Verdict: PASS**
- responseId 400, selectedOfferId 400
- PNRs: OYHFDX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Validation | empty responseId rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. |
| 2 | Reprice | Validation | empty selectedOfferId rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1562 | c80ef7c1-0e75-45c3-95cc-43584476c3a3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5054 | d417fe6f-d85f-4d15-a4c9-b372a7abc7d5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 206 | d9a676c4-c2f9-42aa-b294-cf38e2c0c54e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42821 | 32bfbe6c-c7e6-4d42-873b-facaa8631e27 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10603 | 0f0a26d7-2a6d-4dc5-9498-d4ccd4527b58 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11556 | 71b93e06-a27d-4555-9038-3a4b680daa9b | 06_Reshop_req_res.json |
| 7 | Reprice_Empty_responseId | POST api/v2/Reissue/Reprice | 400 | 173 | aa9152a0-986d-4afe-b158-e6f3949d6eb4 | 07_Reprice_Empty_responseId_req_res.json |
| 8 | Reprice_Empty_selectedOfferId | POST api/v2/Reissue/Reprice | 400 | 125 | 2db6744e-f464-4cf4-8ccd-250fa2334ce6 | 08_Reprice_Empty_selectedOfferId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHFDX / gdsPNR "" (Book, UAE); tickets GF-722137052384(Booked)
- cleanup OYHFDX: Void 200 cid ab975cb2-0f36-499b-be44-41d51720aa6a ["722137052384:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
