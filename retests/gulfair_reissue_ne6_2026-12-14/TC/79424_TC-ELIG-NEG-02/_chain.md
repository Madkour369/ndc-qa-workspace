# 79424_TC-ELIG-NEG-02 - TC-ELIG-NEG-02 - Voided booking is not reported changeable

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-ELIG-NEG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: OPYURJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | rejected or isChangeable = false | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1457 | dc4e7113-8673-4176-9d2a-ace684b184cc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5115 | 6fe61ac5-6d8f-4b74-a658-5f6286fc988c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 0c82702b-a6d1-43f1-aa1d-4c0c1db241a8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40736 | fb0cabb1-83e0-4428-96f0-9cde1e1af953 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9077 | ab7e3992-c6a0-4682-b0cc-6f5e9d2617cb | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 11011 | ef9ee626-13b4-42b6-a347-69b3e6d22af7 | 06_Retrieve_BeforeVoid_req_res.json |
| 7 | Void | POST api/v2/FlightBooking/Void | 200 | 7510 | c6b05440-64e8-443e-8889-676f071af1eb | 07_Void_req_res.json |
| 8 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 4664 | ca3724c6-7781-4ea3-bd30-1731ddd90385 | 08_Retrieve_AfterVoid_req_res.json |
| 9 | Eligibility_AfterVoid | POST api/v2/Reissue/Eligibility | 409 | 3391 | 6b8fd163-ae8e-4ab7-ae2c-29e9315a163d | 09_Eligibility_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPYURJ / gdsPNR "" (Book, UAE); tickets GF-722137052340(Booked)
- cleanup OPYURJ: Void 200 cid c6b05440-64e8-443e-8889-676f071af1eb ["722137052340:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
