# 79428_TC-RESHOP-NEG-02 - TC-RESHOP-NEG-02 - Reshop rejects a voided booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: OYZNLM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | voided booking rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1778 | fadf3961-aafd-4241-b5b6-0e174b4482de | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4983 | 7473af11-0ea5-4f8a-bf25-4d01a97749a0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | 5e2e47c0-0b92-4a39-b4e7-c1561b4fa460 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41099 | c9c56cb8-bbd3-4b7d-ba32-26aead140a23 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11375 | b82fb413-88d2-45cc-9d1c-3bb1a3c9f183 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9524 | 8d72c15e-51a5-4b3f-bda0-c528465e3634 | 06_Retrieve_BeforeVoid_req_res.json |
| 7 | Void | POST api/v2/FlightBooking/Void | 200 | 6838 | 519ae42a-9326-4ddc-8351-fa7bc982cc41 | 07_Void_req_res.json |
| 8 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 3684 | 8913ee72-652d-40bd-bb57-d7b12d8c831d | 08_Retrieve_AfterVoid_req_res.json |
| 9 | Reshop_AfterVoid | POST api/v2/Reissue/Reshop | 409 | 3526 | c2336b22-8eff-4bb8-ab7b-f64aa4ac296d | 09_Reshop_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZNLM / gdsPNR "" (Book, UAE); tickets GF-722137052244(Booked)
- cleanup OYZNLM: Void 200 cid 519ae42a-9326-4ddc-8351-fa7bc982cc41 ["722137052244:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
