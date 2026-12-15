# 79450_TC-REISSUE-NEG-01 - TC-REISSUE-NEG-01 - Error body shape is the same across Eligibility, Reshop, Reprice and Exchange for a missing supplier

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REISSUE-NEG-01; #66441 bug patterns: -
- **Verdict: PASS**
- 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse | 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse | 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse | 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse
- PNRs: OWMIAH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Negative | same status and the same error-body keys on all four endpoints | PASS | 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1243 | d31d497e-e074-421a-a192-ef582e3c044f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4889 | 6eaeea04-4cfd-4c69-92cb-4503dc69d931 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 206 | 923174bd-51e5-4f8f-aae2-18926c52b9a3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41671 | 80b8980c-1e6d-4fcc-b41d-fafe8d1df118 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10310 | af8ca7d5-b542-4fca-9169-91d411e0e6a2 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11599 | ecb519e7-abc9-4c72-b80f-656b18c8486c | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8577 | 35ca0047-6413-4611-b781-a3528e83bf41 | 07_Reprice_req_res.json |
| 8 | Eligibility_NoSupplier | POST api/v2/Reissue/Eligibility | 400 | 127 | 694d942b-2e34-43eb-bc1f-e830e187e111 | 08_Eligibility_NoSupplier_req_res.json |
| 9 | Reshop_NoSupplier | POST api/v2/Reissue/Reshop | 400 | 127 | 567398ff-4d36-4f57-88c2-cd620c7ba9ea | 09_Reshop_NoSupplier_req_res.json |
| 10 | Reprice_NoSupplier | POST api/v2/Reissue/Reprice | 400 | 208 | 02e020b0-e932-4d5e-943f-47ef29314ef1 | 10_Reprice_NoSupplier_req_res.json |
| 11 | Exchange_NoSupplier | POST api/v2/Reissue/Exchange | 400 | 136 | ab411a6a-ca1d-4af6-8886-3d4e683f9411 | 11_Exchange_NoSupplier_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWMIAH / gdsPNR "" (Book, UAE); tickets GF-722137052248(Booked)
- cleanup OWMIAH: Void 200 cid af48e35d-cd1b-4ce2-b3b7-328d7536dc7f ["722137052248:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
