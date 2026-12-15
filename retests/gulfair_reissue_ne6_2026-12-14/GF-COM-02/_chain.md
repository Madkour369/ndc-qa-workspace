# GF-COM-02 - Exchange after the original ticket was voided (after Reprice)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-08; #66441 bug patterns: -
- **Verdict: PASS**
- Exchange after void HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: QNIGZX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Exchange rejected after the original ticket was voided (TC-RI-COMMIT-NEG-08) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1323 | 01c3647c-1a8b-4411-bdf0-99fcc7c6b58c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5160 | aef8a49c-862d-47b0-a538-a11ca178cc2b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 37f21153-9f2e-439e-b754-b9b20fa592cf | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42344 | 705be694-36fc-4165-a82c-95e05c8ff6ad | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9032 | 1c5bfb70-a63f-4925-9e8b-16069286f593 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3730 | 0f3ddfea-a73d-44de-8b4d-4476a1db3501 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11114 | 08cffb65-808c-4d05-bdfa-b9cfc1df0fb2 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8438 | 2d4c43f8-77aa-43ea-8eb4-af6618c8ee66 | 08_Reprice_req_res.json |
| 9 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9045 | a95bce3f-539e-4466-824f-25b5f3a05147 | 09_Retrieve_BeforeVoid_req_res.json |
| 10 | Void | POST api/v2/FlightBooking/Void | 200 | 7101 | 6fd5254d-c264-4386-b53e-71b6a9dc7676 | 10_Void_req_res.json |
| 11 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 3249 | 8df919cd-874c-470a-b34f-83e9477e79ec | 11_Retrieve_AfterVoid_req_res.json |
| 12 | Exchange_AfterVoid | POST api/v2/Reissue/Exchange | 409 | 3113 | 327be2d8-a263-40ce-b3ed-1da70855489c | 12_Exchange_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR QNIGZX / gdsPNR "" (Book, UAE); tickets GF-722137052059(Booked)
- cleanup QNIGZX: Void 200 cid 6fd5254d-c264-4386-b53e-71b6a9dc7676 ["722137052059:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
