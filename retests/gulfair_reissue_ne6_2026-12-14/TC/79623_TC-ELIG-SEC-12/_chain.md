# 79623_TC-ELIG-SEC-12 - TC-ELIG-SEC-12 - Repeated wrong gdsPNR or bookingToken are rejected consistently and do not lock the owner out

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-12; #66441 bug patterns: -
- **Verdict: FAIL**
- 200,400,200,400,200 then 200
- PNRs: OXCFHA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | 5 wrong attempts rejected consistently | FAIL | 200,400,200,400,200 |
| 2 | Eligibility | Security | owner request still succeeds afterwards (no lock-out) | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1339 | 8583d440-1b27-4d9e-b214-d31021240f32 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4916 | 5a1d7b9c-68b3-409a-8d2b-8670790775e8 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 259 | 9c2a40b3-7ee6-4da8-90b2-c40d5f39ace4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39641 | ae1631bc-84f5-48cc-950c-2368e0946dc2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11348 | c83f4364-0024-4169-bf33-dcff51913f5c | 05_Retrieve_req_res.json |
| 6 | Eligibility_Wrong_gdsPNR_1 | POST api/v2/Reissue/Eligibility | 200 | 4575 | 0df5913c-b396-4312-b8ed-a6cd50e833ec | 06_Eligibility_Wrong_gdsPNR_1_req_res.json |
| 7 | Eligibility_Wrong_token_2 | POST api/v2/Reissue/Eligibility | 400 | 140 | becca28f-6704-4aa4-8d74-61b006e87a9a | 07_Eligibility_Wrong_token_2_req_res.json |
| 8 | Eligibility_Wrong_gdsPNR_3 | POST api/v2/Reissue/Eligibility | 200 | 5434 | 37faf6ad-29e4-4317-aa7d-055a33acd60f | 08_Eligibility_Wrong_gdsPNR_3_req_res.json |
| 9 | Eligibility_Wrong_token_4 | POST api/v2/Reissue/Eligibility | 400 | 137 | 2f4febba-2ac5-4391-94bd-b2e735d8e618 | 09_Eligibility_Wrong_token_4_req_res.json |
| 10 | Eligibility_Wrong_gdsPNR_5 | POST api/v2/Reissue/Eligibility | 200 | 4353 | 21f075f3-62e1-4395-8bb4-713ab4de8a20 | 10_Eligibility_Wrong_gdsPNR_5_req_res.json |
| 11 | Eligibility_Owner_After | POST api/v2/Reissue/Eligibility | 200 | 3720 | e1cc0b20-308f-4bcc-bbf3-0e2986f1cfd9 | 11_Eligibility_Owner_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXCFHA / gdsPNR "" (Book, UAE); tickets GF-722137052599(Booked)
- cleanup OXCFHA: Void 200 cid 99d29216-1084-4b7b-94ae-5c224c8b8aa1 ["722137052599:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
