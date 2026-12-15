# 79418_TC-RESHOP-POS-10 - TC-RESHOP-POS-10 - Date change and destination change combined return offers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SGXRPZ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 18 offers |
| 2 | Reshop | Positive | offers on BAH-AUH on D+40 | PASS | 18/18 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1586 | df0e33c9-b66b-4a9b-a3b2-5ed200ae2abc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5289 | 90a1dab4-ef92-42da-a911-55673f08e7ad | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 390 | cc6505b8-0d7a-45be-9e5c-55f549e24488 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45521 | 55ec5a5b-d053-4906-bf3d-f982fd2b0398 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9804 | 2ac18830-bdbf-46a4-aa40-cda302a6d6eb | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10990 | b618c240-3bef-45ca-9d41-bae37f4554af | 06_Reshop_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR SGXRPZ / gdsPNR "" (Book, UAE); tickets GF-722137052335(Booked)
- cleanup SGXRPZ: Void 200 cid 6c4eafad-a41f-401c-ba2a-33f4eb4016f1 ["722137052335:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
