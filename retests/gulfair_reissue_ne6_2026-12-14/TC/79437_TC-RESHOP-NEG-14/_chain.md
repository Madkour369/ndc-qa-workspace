# 79437_TC-RESHOP-NEG-14 - TC-RESHOP-NEG-14 - An unknown airport code is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-14; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Offers are not available
- PNRs: SHGRTE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | An unknown airport code is rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1481 | fec20e6a-453f-4eb4-9615-70416d7bad08 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5210 | f2d32b12-e59f-4cdd-9fae-f9d641e9909d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | 63590ac4-5095-4650-88e1-a20146336db9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40657 | 1c1325d7-8886-4c98-9b0a-52b769e77703 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9964 | 1bf890ee-447d-4290-b875-8b53ae622cfe | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-14 | POST api/v2/Reissue/Reshop | 409 | 9850 | ff854de4-2190-4b27-b467-786a2e4c1e0a | 06_Reshop_NEG-14_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHGRTE / gdsPNR "" (Book, UAE); tickets GF-722137052350(Booked)
- cleanup SHGRTE: Void 200 cid ada674d8-3b77-42e0-9740-9a20ba7c6fad ["722137052350:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
