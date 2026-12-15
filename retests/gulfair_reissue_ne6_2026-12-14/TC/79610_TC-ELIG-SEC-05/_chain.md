# 79610_TC-ELIG-SEC-05 - TC-ELIG-SEC-05 - Script payloads in pnr, gdsPNR and bookingToken are not echoed in the error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-05; #66441 bug patterns: -
- **Verdict: PASS**
- pnr 400, gdsPNR 200, bookingToken 400
- PNRs: SFLBMW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | pnr: script not echoed, no server error | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters; echoed false |
| 2 | Eligibility | Security | gdsPNR: script not echoed, no server error | PASS | HTTP 200; echoed false |
| 3 | Eligibility | Security | bookingToken: script not echoed, no server error | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider.; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1321 | 450c0048-b50b-44fa-9291-8cb3ca88b375 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5278 | ddfd718f-8491-49fd-a13a-573220006470 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 79a6a15d-dce6-4c1e-8d8a-ba373380e90c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42532 | 9b881f52-ace8-436a-90ea-8d8b6a6d812c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8917 | fe61c02d-47e6-4e72-8e68-89037a680b62 | 05_Retrieve_req_res.json |
| 6 | Eligibility_Script_pnr | POST api/v2/Reissue/Eligibility | 400 | 129 | 4faaa19e-352c-499d-bdc5-3c17e94d6a59 | 06_Eligibility_Script_pnr_req_res.json |
| 7 | Eligibility_Script_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 5102 | f5be5bef-847c-4e42-90b5-9fb7e7f128f2 | 07_Eligibility_Script_gdsPNR_req_res.json |
| 8 | Eligibility_Script_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 159 | 5b954e66-4eda-4dd4-aca3-b0d919bad779 | 08_Eligibility_Script_bookingToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFLBMW / gdsPNR "" (Book, UAE); tickets GF-722137052597(Booked)
- cleanup SFLBMW: Void 200 cid 71e2c20a-e0c7-41ae-aa90-0c3cfb628ab7 ["722137052597:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
