# 79471_TC-ELIG-VAL-06 - TC-ELIG-VAL-06 - Empty-string pnr, gdsPNR and bookingToken are rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-06; #66441 bug patterns: -
- **Verdict: FAIL**
- pnr 400, gdsPNR 200, bookingToken 400
- PNRs: RYLVQI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | empty pnr rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. / RegularExpressionValidator: PNR must be 5 to 8 alphanumeric characters. |
| 2 | Eligibility | Validation | empty gdsPNR rejected | FAIL | HTTP 200 |
| 3 | Eligibility | Validation | empty bookingToken rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1385 | 9d9361af-9dbd-4638-84ea-e3afbb5c1d0d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5420 | acea1b57-195f-4318-8f7b-4f2b4ca9f4e1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 306 | 680c93f8-4998-487a-9a0b-da3f94614d20 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43403 | 2cee967e-c6d6-4962-b57c-780fb2a261b2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9056 | f64c863b-ba3e-4eb2-8fcc-d745e2ef9582 | 05_Retrieve_req_res.json |
| 6 | Eligibility_Empty_pnr | POST api/v2/Reissue/Eligibility | 400 | 141 | e5d7d8cd-ff6f-4e44-b63b-7083bdb643b7 | 06_Eligibility_Empty_pnr_req_res.json |
| 7 | Eligibility_Empty_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 4541 | fe8c8867-9988-4fd2-ab30-8fbb0ec2e417 | 07_Eligibility_Empty_gdsPNR_req_res.json |
| 8 | Eligibility_Empty_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 119 | 5933967a-824b-46b5-a50e-0c7095470491 | 08_Eligibility_Empty_bookingToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYLVQI / gdsPNR "" (Book, UAE); tickets GF-722137053499(Booked)
- cleanup RYLVQI: Void 200 cid 50e9081f-88eb-4eca-8a76-f6ebb808a48f ["722137053499:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
