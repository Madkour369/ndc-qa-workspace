# 79438_TC-RESHOP-NEG-15 - TC-RESHOP-NEG-15 - A route the supplier does not serve returns no offers without an error

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-15; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Offers are not available
- PNRs: RZCZLJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | unserved DXB-LYR: HTTP 200 with 0 offers (no error) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available; 0 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1368 | 10663d9d-a0bc-46b6-aa5a-9fcc925f3278 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5465 | 21634a79-c6a9-4e34-8603-8fb1f18c1ffa | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 180 | b67c0eb6-35e1-4d2c-9d3b-9ba947b7c783 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39869 | 9c41a334-085d-4008-a725-4c7b9a6462b8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10586 | 291d88bf-1f36-4ea3-8185-ec52bd4abb26 | 05_Retrieve_req_res.json |
| 6 | Reshop_DXB-LYR | POST api/v2/Reissue/Reshop | 409 | 13926 | c1cadd8f-80b8-46aa-9cc8-5798adc1b551 | 06_Reshop_DXB-LYR_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RZCZLJ / gdsPNR "" (Book, KSA); tickets GF-722137053877(Booked)
- cleanup RZCZLJ: Void 200 cid 39a89610-ccae-4502-b28b-2368c3b46110 ["722137053877:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
