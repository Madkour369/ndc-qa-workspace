# 79561_TC-RESHOP-BIZ-07 - TC-RESHOP-BIZ-07 - modifyPrice per-passenger amounts x passengerQuantity add up to the offer totals (2 ADT + 1 CHD)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYVECN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | sum(paxTotal x quantity) = totalPayable on every offer | PASS | 0/20 offers off; e.g. [{"t":"ADT","q":2,"tot":0},{"t":"CHD","q":1,"tot":0}] vs 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1359 | 53596709-e5c8-4ab8-84cb-4df257698af5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5109 | b6e59567-ebf3-44d4-b222-cb06b789552c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 190 | 10aba7e9-0bf2-47a6-a374-1c2e337b219c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45255 | 92761d9b-7f84-487f-9d8c-f076e4b69a23 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11324 | 6d8d9b67-85a9-46d1-bd62-b9a4c4f5f9b2 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11020 | 733b236e-8cd9-4430-993e-39859f83b062 | 06_Reshop_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYVECN / gdsPNR "" (Book, UAE); tickets GF-722137052442(Booked), GF-722137052443(Booked), GF-722137052444(Booked)
- cleanup OYVECN: Void 200 cid 92ff7770-49e2-4ef6-a472-2f18b3e31246 ["722137052442:Voided","722137052443:Voided","722137052444:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
