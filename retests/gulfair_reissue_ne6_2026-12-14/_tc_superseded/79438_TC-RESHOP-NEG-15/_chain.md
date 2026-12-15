# 79438_TC-RESHOP-NEG-15 - TC-RESHOP-NEG-15 - A route the supplier does not serve returns no offers without an error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-15; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OPZFEA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | unserved DXB-SYD: HTTP 200 with 0 offers (no error) | FAIL | HTTP 200; 4 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1491 | 87548ba1-cd2a-4e30-a2d8-ae4fb44ba2b4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5157 | 9adcaecc-c18a-47fc-b8e6-02afca3aafa7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 91827936-32f5-49af-add8-b65e44f4f931 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43827 | 0f1520cf-7924-409a-b741-40c6e82c98d3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10507 | 7bd0a7b1-0c2e-424d-b121-2903d4d9e658 | 05_Retrieve_req_res.json |
| 6 | Reshop_DXB-SYD | POST api/v2/Reissue/Reshop | 200 | 21558 | 13251c2a-c418-4895-b087-4feeeda74b47 | 06_Reshop_DXB-SYD_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPZFEA / gdsPNR "" (Book, UAE); tickets GF-722137052342(Booked)
- cleanup OPZFEA: Void 200 cid 38697a84-2660-4e86-80b9-7dfe465664b2 ["722137052342:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
