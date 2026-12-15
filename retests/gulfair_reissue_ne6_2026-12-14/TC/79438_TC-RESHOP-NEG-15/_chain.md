# 79438_TC-RESHOP-NEG-15 - TC-RESHOP-NEG-15 - A route the supplier does not serve returns no offers without an error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-15; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Offers are not available
- PNRs: OYJTQP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | unserved DXB-LYR: HTTP 200 with 0 offers (no error) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available; 0 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3966 | e944f036-d091-46e7-b1e4-f5a47fc6ef83 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5190 | 21bd6dfa-8d0a-47af-bdfb-74d472388c73 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 12f62d7a-138b-4d00-bc60-e3c0e4abb602 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41186 | c68c59e1-63d8-462d-89de-80fd3baa986e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10253 | ace119f1-4e6f-4a68-b4ac-36520cc6159c | 05_Retrieve_req_res.json |
| 6 | Reshop_DXB-LYR | POST api/v2/Reissue/Reshop | 409 | 9624 | c7eeaab2-1914-492c-b2ce-5686b1793ffc | 06_Reshop_DXB-LYR_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYJTQP / gdsPNR "" (Book, UAE); tickets GF-722137052633(Booked)
- cleanup OYJTQP: Void 200 cid 998864bb-5a9f-4fc4-8e32-bce2758f4620 ["722137052633:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
