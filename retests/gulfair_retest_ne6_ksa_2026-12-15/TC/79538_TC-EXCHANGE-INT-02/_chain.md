# 79538_TC-EXCHANGE-INT-02 - TC-EXCHANGE-INT-02 - A reissued ticket can be voided

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Integration; #66441 test cases: TC-EXCHANGE-INT-02; #66441 bug patterns: GF-BUG-07
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- PNRs: PANNZK (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Integration | Void of the reissued ticket: HTTP 200 and tickets Voided | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; after: GF-722137054029(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5334 | b6247931-4198-4afe-bc1d-bfc3867665de | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7086 | a2f89d0d-2f3d-4e9f-92ca-3b6852c7b15e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1203 | 7569f7eb-7da2-4f39-b0c7-0c9f1e718778 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49777 | 4741b6b8-be58-4cd1-8b6e-9b4e84d6c1d6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12371 | 13ad69e4-34cc-4e4b-a987-be1b2e664ce8 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11549 | fcd32cfe-671e-4149-90cc-b4ceb2b40f36 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12155 | da432b45-2c46-4a69-a697-cba6aee8a055 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8327 | c0d0d0b2-b768-4b4b-9a12-dcbec8918aa3 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36200 | 729dc6c0-3360-479d-83f5-44a77170bca7 | 09_Exchange_req_res.json |
| 10 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10558 | 3fc1e2a3-6cb3-4c19-a909-895dbfc942e8 | 10_Retrieve_BeforeVoid_req_res.json |
| 11 | Void | POST api/v2/FlightBooking/Void | 409 | 702 | 59b01d83-bc3d-4c31-b1b8-2acdf53bef5a | 11_Void_req_res.json |
| 12 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10793 | 610e4b2a-51d6-4ccd-89cc-2536cc9a11e7 | 12_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PANNZK / gdsPNR "" (Book, KSA); tickets GF-722137054022(Booked)
- cleanup PANNZK: Void 409 cid 59b01d83-bc3d-4c31-b1b8-2acdf53bef5a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup PANNZK: first Void 409 (cid 77f4008a-4074-4ed1-8d76-19a3f274f0e4), retry after 20 s 409 (cid 8ff11e09-4e27-476b-9391-bcb9fc781c03)
- cleanup PANNZK: Void 409 cid 8ff11e09-4e27-476b-9391-bcb9fc781c03 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
