# 79446_TC-EXCHANGE-NEG-02 - TC-EXCHANGE-NEG-02 - A second Exchange with the same repriced offer is rejected and issues no second ticket set

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-02; #66441 bug patterns: GF-BUG-10
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBRVCV (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | second Exchange rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Negative | one ticket set only (Retrieve tickets = first Exchange tickets) | PASS | first GF-722137054028(Booked) / second GF-722137054028(Booked) / retrieve GF-722137054028(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6448 | 70a6b0b9-9f21-4f11-85a0-667930ef8d81 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5946 | 675c238a-3bea-4d5e-85fa-8a8125f92e4e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1202 | 1822b6f1-2abc-4a53-9453-828f8cc60b00 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48517 | 8ae33878-6358-4e41-92e6-2f843d53e308 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12644 | 807de0c5-6c42-4b21-b14a-04818b912089 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11413 | 8fab01c3-b741-47c4-b28c-3d80f28095b0 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12597 | c242982a-f2d9-4326-923d-004598070c4f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7974 | 0574464f-27b3-4ead-a9b3-c183f2ee732a | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31917 | fb615c09-d353-48cf-8cb0-23f47003982b | 09_Exchange_req_res.json |
| 10 | Exchange_Second | POST api/v2/Reissue/Exchange | 200 | 28954 | f9076d1d-ac96-4b9c-ab66-d3376ab98a3c | 10_Exchange_Second_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8857 | 3c376b77-9b3f-465c-bfb4-db858e461469 | 11_Retrieve_After_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBRVCV / gdsPNR "" (Book, KSA); tickets GF-722137053869(Booked)
- cleanup PBRVCV: first Void 409 (cid 69cc08c2-545c-46fe-a5ea-cfc1b4e3bbb8), retry after 20 s 409 (cid b7722f11-12e7-4ff8-9a7b-34bc2cb73bcf)
- cleanup PBRVCV: Void 409 cid b7722f11-12e7-4ff8-9a7b-34bc2cb73bcf ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
