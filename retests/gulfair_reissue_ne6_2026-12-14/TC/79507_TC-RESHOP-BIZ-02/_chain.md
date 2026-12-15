# 79507_TC-RESHOP-BIZ-02 - TC-RESHOP-BIZ-02 - Exchange penalty text uses the rulesAndPenalties format

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-02; #66441 bug patterns: GF-BUG-06
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYXHAH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | every offer carries the date-change penalty in rulesAndPenalties | FAIL | 0/20 offers; priceClasses 4 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1568 | da75cb09-1165-4ed7-99a6-5cf1fbf99013 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4907 | 4b81bd4e-ac46-4c17-996b-e8ddcdb77cd7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | 9b2f1f0a-3dab-4330-9bad-3d4bb3537534 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40913 | a82341c0-c751-44a9-800f-eec087002326 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10996 | 2e3eb940-c999-493c-a08b-4e369a76deb5 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11517 | 2eb9af25-67bc-42d0-9294-70eac2010ceb | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYXHAH / gdsPNR "" (Book, UAE); tickets GF-722137052292(Booked)
- cleanup OYXHAH: Void 200 cid a14f41cb-4e5d-4a2a-a9c2-c06b7fa3b8e3 ["722137052292:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
