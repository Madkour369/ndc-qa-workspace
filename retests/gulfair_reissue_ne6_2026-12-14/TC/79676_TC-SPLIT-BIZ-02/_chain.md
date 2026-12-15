# 79676_TC-SPLIT-BIZ-02 - TC-SPLIT-BIZ-02 - Selecting an adult without the infant who travels with them is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYFKNU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | Selecting an adult without the infant who travels with them is rejected with 409 (HTTP 409, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2,INFx1; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2525 | e96ddc5e-a671-47f4-8004-51c572fa4f22 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6326 | ebbdd30b-7314-4764-a8e7-63a45d4e3800 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | d287e12e-6348-46e9-8340-01c5126876a4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45017 | a6452e7b-6b37-467c-b911-1aed9fa14e9c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10983 | ceca35f1-301e-4fc9-bc42-0ae4cf560112 | 05_Retrieve_req_res.json |
| 6 | Reshop_BIZ-02 | POST api/v2/Reissue/Reshop | 200 | 11771 | 2cddb147-4924-4491-a913-940c7be8b60e | 06_Reshop_BIZ-02_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFKNU / gdsPNR "" (Book, UAE); tickets GF-722137053196(Booked), GF-722137053197(Booked), GF-722137053198(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"INF"}]; infant link [{"id":"PAX3","parent":"PAX1"}]
- cleanup OYFKNU: Void 200 cid 2cea5fe1-750e-4908-b089-7821cefbca42 ["722137053196:Voided","722137053197:Voided","722137053198:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
