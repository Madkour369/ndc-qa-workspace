# 79507_TC-RESHOP-BIZ-02 - TC-RESHOP-BIZ-02 - Exchange penalty text uses the rulesAndPenalties format

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-02; #66441 bug patterns: GF-BUG-06
- **Verdict: FAIL**
- HTTP 200
- PNRs: ROFMZP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | every offer carries the date-change penalty in rulesAndPenalties | FAIL | 0/20 offers; priceClasses 4 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1705 | 13993e7b-c033-4117-a164-c9c5e016da07 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4869 | 35e8d82c-9116-4eed-93e5-91415eb5249f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | f63d5f49-e94a-4450-bcff-8aaa81deafb2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41600 | daf9e155-c9ce-474e-a1dd-933e59a855ad | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9270 | 6d0ddba2-3bc9-4d14-b75e-355bd5c53981 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9846 | d3c1fc6c-f29f-4e7c-84c7-7df8b8ba18af | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROFMZP / gdsPNR "" (Book, UAE); tickets GF-722137053593(Booked)
- cleanup ROFMZP: Void 200 cid c19ddf68-6a43-4bb3-a956-e45c8c1eaf21 ["722137053593:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
