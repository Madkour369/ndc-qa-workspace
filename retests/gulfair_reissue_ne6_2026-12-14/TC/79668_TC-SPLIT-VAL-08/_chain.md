# 79668_TC-SPLIT-VAL-08 - TC-SPLIT-VAL-08 - An empty paxIds array is handled consistently

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-08; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/200
- PNRs: OYHEEW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | paxIds [] handled like no paxIds (same status) and the 1-of-2 count is rejected (GF-BUG-09) | FAIL | [] HTTP 200 / none HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1858 | c720a98d-a612-4e62-9d8d-8db7f79988f0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5027 | 87246763-00b2-4e11-93d3-0bbab77bebd5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | fea7a82c-0a31-4f34-a676-80be444414b6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41863 | c2c6ab8b-01bf-42fa-b315-cb2a8699c7c3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10803 | 2e7abe5c-ac1b-4b17-b867-76d864b9ea9c | 05_Retrieve_req_res.json |
| 6 | Reshop_EmptyPaxIds_count1 | POST api/v2/Reissue/Reshop | 200 | 11955 | 098dce88-ef2e-462a-95fa-0d221a6f2457 | 06_Reshop_EmptyPaxIds_count1_req_res.json |
| 7 | Reshop_NoPaxIds_count1 | POST api/v2/Reissue/Reshop | 200 | 11063 | 2f0ed591-d01d-4524-afea-7ac0b4e7b9dd | 07_Reshop_NoPaxIds_count1_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHEEW / gdsPNR "" (Book, UAE); tickets GF-722137052759(Booked), GF-722137052760(Booked)
- cleanup OYHEEW: Void 200 cid 9a2af45c-c515-42be-b1df-bba36fdb5871 ["722137052759:Voided","722137052760:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
