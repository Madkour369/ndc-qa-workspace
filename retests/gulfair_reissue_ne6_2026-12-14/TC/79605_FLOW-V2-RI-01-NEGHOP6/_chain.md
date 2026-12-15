# 79605_FLOW-V2-RI-01-NEGHOP6 - FLOW-V2-RI-01-NEGHOP6 - The chain stops cleanly when Eligibility gets an invalid id

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: FLOW-V2-RI-01-NEGHOP6; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 603: Access denied: You donât have permission to perform any actions on this booking.
- PNRs: OXYJLD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | Eligibility with an invalid id rejected (4xx), clean error | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. |
| 2 | Retrieve | Negative | booking unchanged after the stopped chain | PASS | before GF-722137052593(Booked) / after GF-722137052593(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1481 | c4157b62-6c73-4d1b-9c47-150309c8379a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4864 | c436d1b3-a609-404f-a8ad-f01fe0bff7e6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | d361263f-ddae-403f-acb7-0a3897fd7408 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45406 | e62c7791-b11f-4136-b48e-d9df982be284 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10324 | f87d5ad4-f515-46a7-b315-5ef0e92500c6 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10623 | 73b5b743-b528-48c6-be70-694019281af7 | 06_Retrieve_Before_req_res.json |
| 7 | Eligibility_InvalidId | POST api/v2/Reissue/Eligibility | 409 | 1893 | 7af1deb5-dcbc-447d-8d20-f858033713c1 | 07_Eligibility_InvalidId_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10226 | 2443e663-14ec-4786-8fb4-391bce86e878 | 08_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXYJLD / gdsPNR "" (Book, UAE); tickets GF-722137052593(Booked)
- cleanup OXYJLD: Void 200 cid 2d21811a-7e1f-4892-af7c-d55516172091 ["722137052593:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
