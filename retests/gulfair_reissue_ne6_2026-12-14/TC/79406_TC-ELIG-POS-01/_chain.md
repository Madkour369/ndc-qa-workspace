# 79406_TC-ELIG-POS-01 - TC-ELIG-POS-01 - Ticketed booked PNR: Eligibility HTTP 200 with isChangeable = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-ELIG-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OWOHPV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | HTTP 200 and isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2177 | fc855235-f903-4a2b-856d-f320a07c9fe7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5324 | 12bfd11e-9237-4336-9d91-d6081b6d4cc0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 797a24dc-0c71-4057-9c93-6111003dc804 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39708 | 15238c83-575e-48ac-a735-bab5f5d74f21 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9312 | 793cc595-8165-4ca2-9295-5a8a60603c84 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4095 | a15c8a6c-39ed-459d-baad-a9e9993d9a97 | 06_Eligibility_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWOHPV / gdsPNR "" (Book, UAE); tickets GF-722137052235(Booked)
- cleanup OWOHPV: Void 200 cid 6fba531d-9ca2-42d6-bf67-dfafc4f44197 ["722137052235:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
