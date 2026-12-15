# 79431_TC-RESHOP-NEG-06 - TC-RESHOP-NEG-06 - Passengers with an extra type not in the booking is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SFEPOK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with an extra type not in the booking is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1448 | 11b8a56b-1e04-464c-aca0-b4885f5205f2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5183 | b2c89ca3-9c8c-4d66-be90-5f2d100f2971 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | c7700c61-aba0-46e7-b60a-ed80fd818fdd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40248 | 7c5c214d-be68-403f-8fd3-a7b15153cb7b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10088 | 58ce0412-1419-4e4a-add0-db2d24277281 | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-06 | POST api/v2/Reissue/Reshop | 200 | 10350 | 4d10fd30-9fa0-48ba-b032-bd6ee6a22b6e | 06_Reshop_NEG-06_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SFEPOK / gdsPNR "" (Book, UAE); tickets GF-722137052346(Booked)
- cleanup SFEPOK: Void 200 cid 2829841f-813b-4e69-8c41-8b15abd846e6 ["722137052346:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
