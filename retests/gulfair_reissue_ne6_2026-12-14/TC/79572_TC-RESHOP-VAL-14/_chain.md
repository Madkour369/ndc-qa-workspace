# 79572_TC-RESHOP-VAL-14 - TC-RESHOP-VAL-14 - Every modifyPrice amount is an object with a numeric amount and a currency code

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-14; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLZPLI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | all modifyPrice amounts {amount:number, currency:XXX} | PASS | all 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1390 | d305b1ab-b637-4034-9f15-14e55f4aa4db | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4985 | ac2c7c12-2223-4c53-ae82-688b28c111b7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 237 | bf06c81f-279e-41a2-8dac-e2da7a58a58d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41835 | 685c0f7e-7182-4e0f-aa57-c8fbbdb8ab52 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10409 | 0875c9f4-87a0-4527-a2e8-72dea56dffa1 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9972 | c7d29571-7172-4e42-bdf4-d1ae84d20308 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLZPLI / gdsPNR "" (Book, UAE); tickets GF-722137052566(Booked)
- cleanup SLZPLI: Void 200 cid 48298505-6cd7-482d-a4e1-0ba641e34789 ["722137052566:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
