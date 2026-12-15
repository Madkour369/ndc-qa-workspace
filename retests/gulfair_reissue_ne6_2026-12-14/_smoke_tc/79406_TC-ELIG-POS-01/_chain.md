# 79406_TC-ELIG-POS-01 - TC-ELIG-POS-01 - Ticketed booked PNR: Eligibility HTTP 200 with isChangeable = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-ELIG-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZQEUO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | HTTP 200 and isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 34849 | f37e5ddb-c375-488d-bdaa-10ac6ed284db | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6037 | a1df3a94-8450-46a4-9b8e-0f0f7d77c251 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 409 | df9fb132-9b97-4623-bdb2-e9144e32b672 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39460 | c122dd6f-fbe1-4a4e-b5fb-a9dda74ea595 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9393 | 2ef67eb5-3960-4d7c-924c-aef9c20bc3c1 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4017 | 861b0c87-edf6-4ff9-8683-7d0787f548e6 | 06_Eligibility_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZQEUO / gdsPNR "" (Book, UAE); tickets GF-722137052195(Booked)
- cleanup OZQEUO: Void 200 cid cca6669d-e598-4590-bb3c-035a4b7f3ad1 ["722137052195:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
