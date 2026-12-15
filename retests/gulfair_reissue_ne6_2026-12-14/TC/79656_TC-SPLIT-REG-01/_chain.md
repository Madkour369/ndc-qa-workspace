# 79656_TC-SPLIT-REG-01 - TC-SPLIT-REG-01 - A supplier without split support returns isSplitSupported = false

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-SPLIT-REG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- {"isChangeable":true}
- PNRs: OYTFNN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Regression | isChangeable = true and isSplitSupported = false (DTO rev 3) | FAIL | HTTP 200 {"isChangeable":true} (isSplitSupported absent) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2186 | bd67c3b1-415c-4de0-bfa8-3e54198968b2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5166 | fbe49758-0111-4c86-8a5f-eade8dd4a83b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 175780a0-f64a-4214-abe0-e3140ef84504 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41293 | f8d7974d-680e-42de-8dd5-b3c206a22fba | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11482 | d5e0e4b7-b029-4e74-988c-c44a51ba2c12 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3725 | cfb81982-2db6-4f4d-8427-e5caa22c2f14 | 06_Eligibility_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYTFNN / gdsPNR "" (Book, UAE); tickets GF-722137052755(Booked), GF-722137052756(Booked)
- cleanup OYTFNN: Void 200 cid 4ed5c004-84fa-4a55-850d-160c86fccf6b ["722137052755:Voided","722137052756:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
