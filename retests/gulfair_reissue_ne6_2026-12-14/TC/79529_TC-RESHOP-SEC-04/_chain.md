# 79529_TC-RESHOP-SEC-04 - TC-RESHOP-SEC-04 - A foreign gdsPNR and bookingToken with the tester's pnr do not expose another booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Requested PNR/OrderID does not match with the BookingID
- PNRs: SMZTNJ (voided/cancelled), SLEOKS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | rejected; booking B data not returned | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID; mentions B false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1443 | 2789991a-0f65-4859-8444-2d4b6d9d4952 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5322 | 5e129e44-19b8-4d1b-8cc3-c2f54731efde | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 08e562fd-0502-40ac-80d2-35efaf61052d | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 41520 | 3367c317-098d-4eab-b232-9c6618664d21 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11425 | f41b407c-6a32-4cd8-a96f-b809a1530222 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1539 | d840f8de-2b0a-4d6f-81c9-2b19b32cda29 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5155 | 9167221a-821a-41ba-832f-ade7327968a4 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 351 | cb6b744a-66e8-479f-8e8a-b9562865e8e5 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 43149 | 9db8f6ac-78c0-48f9-b833-fa358edaf337 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9571 | ff6e1aca-8c08-4b25-9e04-be321d308d1b | 10_B_Retrieve_req_res.json |
| 11 | Reshop_PnrA_gdsPnrB_TokenB | POST api/v2/Reissue/Reshop | 409 | 3022 | a6c515cf-518e-4d14-852b-b455d1425d45 | 11_Reshop_PnrA_gdsPnrB_TokenB_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- A_PNR SMZTNJ / gdsPNR "" (Book, UAE); tickets GF-722137052533(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- B_PNR SLEOKS / gdsPNR "" (Book, UAE); tickets GF-722137052538(Booked)
- cleanup SMZTNJ: Void 200 cid 884c1fb2-2d6d-4d15-8bb5-c5d337d9ceb9 ["722137052533:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup SLEOKS: Void 200 cid 75278ed3-660c-4175-b838-1919b746dd70 ["722137052538:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
