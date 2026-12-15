# 79471_TC-ELIG-VAL-06 - TC-ELIG-VAL-06 - Empty-string pnr, gdsPNR and bookingToken are rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-ELIG-VAL-06; #66441 bug patterns: -
- **Verdict: FAIL**
- pnr 400, gdsPNR 200, bookingToken 400
- PNRs: ROKYNL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | empty pnr rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. / RegularExpressionValidator: PNR must be 5 to 8 alphanumeric characters. |
| 2 | Eligibility | Validation | empty gdsPNR rejected | FAIL | HTTP 200 |
| 3 | Eligibility | Validation | empty bookingToken rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1762 | 0538760c-450c-416f-8d8a-42d0eb259fcd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5380 | 27e7a864-52f1-4b66-9c61-f170fada0401 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 09dfde48-9363-464b-b9cc-cd595481a3db | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40771 | 8f8b598c-f87c-4b6a-9795-5801b2300b92 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12551 | 9272c4c5-0431-4536-a429-9f418d8b7893 | 05_Retrieve_req_res.json |
| 6 | Eligibility_Empty_pnr | POST api/v2/Reissue/Eligibility | 400 | 138 | 82376267-3d78-4f0e-9b5a-9d67be51aaca | 06_Eligibility_Empty_pnr_req_res.json |
| 7 | Eligibility_Empty_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 5974 | b4170724-456e-4cfa-90f5-158e516b1162 | 07_Eligibility_Empty_gdsPNR_req_res.json |
| 8 | Eligibility_Empty_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 120 | d5a3aac8-1b4e-4861-8835-0a7af9ba50ff | 08_Eligibility_Empty_bookingToken_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROKYNL / gdsPNR "" (Book, KSA); tickets GF-722137054044(Booked)
- cleanup ROKYNL: Void 200 cid fe2bc503-f21b-41ad-9ffd-339173850fdf ["722137054044:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
