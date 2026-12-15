# 79407_TC-ELIG-POS-02 - TC-ELIG-POS-02 - Booking ticketed through Hold and BookAfterHold: isChangeable = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-ELIG-POS-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHWMV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | HTTP 200 and isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2492 | 8a8d5e90-d2de-4a23-8b8d-3e6fc661f264 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5153 | cf9c7509-a0b3-4ce2-b3b3-c583ac5eeb69 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 79f3137b-708b-4a11-aa67-419fa6048b54 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 13910 | c7b02b67-8479-4990-ac8b-4f439fce57f0 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3331 | e761a206-00c3-4b6b-a310-aac525f8fd89 | 05_Retrieve_req_res.json |
| 6 | BookAfterHold | POST api/v2/FlightBooking/BookAfterHold | 200 | 19137 | cad4a911-bdf7-431a-98c6-6d7e1f95b9e7 | 06_BookAfterHold_req_res.json |
| 7 | Retrieve_AfterBookAfterHold | POST api/v2/FlightBooking/Retrieve | 200 | 9980 | e020f044-2840-4b85-b1a0-cc655933f79a | 07_Retrieve_AfterBookAfterHold_req_res.json |
| 8 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3898 | 246b4686-d6a0-443f-a841-f00130fbec56 | 08_Eligibility_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHWMV / gdsPNR "" (Hold, UAE); tickets none
- cleanup OYHWMV: Void 200 cid 3f94c3ca-d2ba-4fcd-b979-677619815fde ["722137052318:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
