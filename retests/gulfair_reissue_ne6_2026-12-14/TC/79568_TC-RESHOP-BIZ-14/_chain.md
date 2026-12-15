# 79568_TC-RESHOP-BIZ-14 - TC-RESHOP-BIZ-14 - Change penalty matches the exchange penalty in the booked fare rules

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-14; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYZNQV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | same-family offers: penalty = 257 | FAIL | 5 ECONOMY SMART offers; penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1486 | b60ff8b1-80aa-462e-a318-7f7a9c93a9d9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5496 | a5ae1345-0518-4728-9501-b160d385edd2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 6ce05d6c-fa79-49c2-8b29-2b142f11408e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40833 | c520792e-b7fd-47bb-a0f3-0a6375efc5ae | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11018 | 9657efb8-321f-4d56-b75d-a681e89d26ec | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12077 | b839c51d-818b-4d60-bbc5-8b976ecc92e8 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZNQV / gdsPNR "" (Book, UAE); tickets GF-722137052560(Booked)
- booked ECONOMY SMART: fare rule date-change fee 257
- cleanup OYZNQV: Void 200 cid cc9e5857-e7c3-4eee-ab04-29904afbe64a ["722137052560:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
