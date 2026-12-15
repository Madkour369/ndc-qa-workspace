# GF-COM-02 - Exchange after the original ticket was voided (after Reprice)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-08; #66441 bug patterns: -
- **Verdict: PASS**
- Exchange after void HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: RWOOKJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Exchange rejected after the original ticket was voided (TC-RI-COMMIT-NEG-08) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1242 | a3386efa-e6e7-48aa-9682-4ca5e787a52a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4953 | bf30581a-1e4c-4398-85db-2cdf3047af00 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | 23178576-7ca2-49fb-9009-cbb5267dea82 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39699 | 57201615-9cec-4205-8739-6863352242c6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9738 | c3029218-3831-4cbb-a8ea-0bcbb129bec0 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3730 | 89b41a6c-3663-4973-b631-79d346691604 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10086 | 435cc7f0-fed5-471e-89e2-6bcecfb057ae | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7835 | 544bcaa6-654b-4bd6-8f92-5a8f62a86883 | 08_Reprice_req_res.json |
| 9 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9094 | c09c60bb-bc5e-4c64-a0bf-6a0d556c83e2 | 09_Retrieve_BeforeVoid_req_res.json |
| 10 | Void | POST api/v2/FlightBooking/Void | 200 | 6372 | d522d8b3-7c10-4fff-9560-4d8584184a2d | 10_Void_req_res.json |
| 11 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 3364 | 469e8a41-56b7-4b8d-b236-4a10e2438603 | 11_Retrieve_AfterVoid_req_res.json |
| 12 | Exchange_AfterVoid | POST api/v2/Reissue/Exchange | 409 | 3586 | 1272258f-7750-4da5-baec-c92c7f312417 | 12_Exchange_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RWOOKJ / gdsPNR "" (Book, UAE); tickets GF-722137053702(Booked)
- cleanup RWOOKJ: Void 200 cid d522d8b3-7c10-4fff-9560-4d8584184a2d ["722137053702:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
