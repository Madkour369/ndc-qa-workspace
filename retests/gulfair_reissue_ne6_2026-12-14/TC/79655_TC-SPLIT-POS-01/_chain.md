# 79655_TC-SPLIT-POS-01 - TC-SPLIT-POS-01 - A split-capable supplier returns isSplitSupported = true with isChangeable = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-01; #66441 bug patterns: -
- **Verdict: N/A (verified)**
- Gulf Air is not a split-capable supplier: Eligibility {"isChangeable":true} (no isSplitSupported). The split-capable cases are graded against TC-SPLIT-NEG-10.
- PNRs: OYPFRB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | isSplitSupported = true and isChangeable = true | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2488 | de486157-66d4-40e7-ba7e-797d17f42e33 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5120 | 48aa8239-bf82-4fea-aa3e-5398f2ec0c8b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 255 | a6cc63a6-a34c-4269-9f35-08b069831032 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41059 | 1aef8c27-f3e0-4fee-a924-54c69a0f066a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10842 | 4c8601ea-06d6-4e93-93c2-5c21e72c5b4e | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3988 | 95208dee-1abe-4ffa-b750-d2820b47ea09 | 06_Eligibility_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYPFRB / gdsPNR "" (Book, UAE); tickets GF-722137052753(Booked), GF-722137052754(Booked)
- cleanup OYPFRB: Void 200 cid f2dd9388-8b6f-4d25-9d3b-8596da4cca3b ["722137052753:Voided","722137052754:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
