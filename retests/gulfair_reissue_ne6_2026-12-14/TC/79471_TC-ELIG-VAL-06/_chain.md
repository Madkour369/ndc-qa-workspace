# 79471_TC-ELIG-VAL-06 - TC-ELIG-VAL-06 - Empty-string pnr, gdsPNR and bookingToken are rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-06; #66441 bug patterns: -
- **Verdict: FAIL**
- pnr 400, gdsPNR 200, bookingToken 400
- PNRs: SBLPWV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | empty pnr rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. / RegularExpressionValidator: PNR must be 5 to 8 alphanumeric characters. |
| 2 | Eligibility | Validation | empty gdsPNR rejected | FAIL | HTTP 200 |
| 3 | Eligibility | Validation | empty bookingToken rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1288 | 8279cd46-a576-41f2-879d-40324acf09cc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5254 | fb085788-85ef-43b6-96a1-74276c16a528 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | 071af097-04b9-4f88-9658-35e4449ac90b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39043 | 05a613b4-0b24-4782-b09d-cb6b6b430bdd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8888 | 076c2a53-3b32-486d-9aec-5776ecbcfd0e | 05_Retrieve_req_res.json |
| 6 | Eligibility_Empty_pnr | POST api/v2/Reissue/Eligibility | 400 | 129 | 8a773a14-554f-48fc-ae46-dfcde8893a7f | 06_Eligibility_Empty_pnr_req_res.json |
| 7 | Eligibility_Empty_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 4343 | d8cfa3d2-1677-4db6-9e9c-93edcf72d1a9 | 07_Eligibility_Empty_gdsPNR_req_res.json |
| 8 | Eligibility_Empty_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 118 | 0e8e85c6-6847-4068-bfd8-6fbdc2e2d6e5 | 08_Eligibility_Empty_bookingToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBLPWV / gdsPNR "" (Book, UAE); tickets GF-722137052374(Booked)
- cleanup SBLPWV: Void 200 cid 2e33aa31-43a8-43fd-96a1-7a49cff15687 ["722137052374:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
