# 79565_TC-RESHOP-BIZ-11 - TC-RESHOP-BIZ-11 - No offer has a negative totalPayable or negative penalty (highest Economy family booked)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-11; #66441 bug patterns: -
- **Verdict: PASS**
- D+37 10 offers, D+60 10 offers
- PNRs: OYIJDU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | D+37: no negative totalPayable/penalty | PASS | 0/10 negative; min payable 0 |
| 2 | Reshop | Business Rule | D+60: no negative totalPayable/penalty | PASS | 0/10 negative; min payable 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1407 | c6006585-0ff0-4c99-a427-52b552e0074c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4931 | bf0b01ac-3255-4e7d-98c0-fd9a3f101261 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 162 | c242067d-6753-4d98-b97a-e1a1025452e5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41267 | f89d5b33-0346-4a41-bfc9-7e56f6cdc2cd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11060 | 6fe96d2c-c1d9-4759-9130-42be5ad50ec7 | 05_Retrieve_req_res.json |
| 6 | Reshop_D+37 | POST api/v2/Reissue/Reshop | 200 | 11425 | f33139e6-0465-4cd7-ae5f-7c4de877de67 | 06_Reshop_D+37_req_res.json |
| 7 | Reshop_D+60 | POST api/v2/Reissue/Reshop | 200 | 11036 | e8cc5f4b-766c-482f-b72e-134b00be0561 | 07_Reshop_D+60_req_res.json |

## Observations

- offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYIJDU / gdsPNR "" (Book, UAE); tickets GF-722137052556(Booked)
- cleanup OYIJDU: Void 200 cid fd4629a9-0fdb-4f31-97c2-0e9537733728 ["722137052556:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
