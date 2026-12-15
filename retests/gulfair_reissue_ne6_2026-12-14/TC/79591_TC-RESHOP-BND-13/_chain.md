# 79591_TC-RESHOP-BND-13 - TC-RESHOP-BND-13 - Reissue of a booking whose flight departs within 24 hours is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-13; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SBKXUJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | booking departing in 15.7 h: Eligibility and Reshop handled (no server error) | PASS | HTTP 200; Eligibility HTTP 200 {"isChangeable":true}; Reshop offers 20 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1735 | 8f130192-acf7-4b98-8391-da60deaecfa0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5057 | 170c6375-8b1e-44b2-887c-c9a1a1b0d475 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | b97e435e-3aa0-4f85-8a18-3606a4f305c5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40289 | 56e3f0fc-f589-4264-899e-98895411df86 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9678 | ddca5bdc-08ad-4421-9c6d-7480d7f8bd66 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4385 | 26ee9323-65fb-4186-b356-f8aa76a025c7 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12676 | 1088c209-3a8b-485b-8e53-205eb3ae136b | 07_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2026-12-15T07:45:00
- PNR SBKXUJ / gdsPNR "" (Book, UAE); tickets GF-722137052490(Booked)
- booked flight departs 2026-12-15T07:45:00 local = 15.7 h from now
- cleanup SBKXUJ: Void 200 cid df044c01-271b-4199-92cb-92bfc8f7e0b4 ["722137052490:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
