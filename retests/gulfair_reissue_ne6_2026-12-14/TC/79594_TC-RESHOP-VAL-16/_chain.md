# 79594_TC-RESHOP-VAL-16 - TC-RESHOP-VAL-16 - A date with a time part or a time-zone offset searches the intended local day

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-16; #66441 bug patterns: -
- **Verdict: FAIL**
- time_2330 200, offset_plus4 200
- PNRs: OYTLZC (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | time_2330: no server error and offers depart on 2027-01-10 | PASS | HTTP 200; departure days 2027-01-10 |
| 2 | Reshop | Validation | offset_plus4: no server error and offers depart on 2027-01-10 | FAIL | HTTP 200; departure days 2027-01-09 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1712 | 5c6d8d8e-ec89-457d-bf48-00a51ea704c7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5476 | 0a3f1ff8-832f-410e-902a-f0044f2db295 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 170 | 5328b780-024f-48af-af6a-eee1b5dbee8a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42166 | fcba81e4-cc4b-4a63-bb3b-b5a4f37d89af | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11161 | c9b019c9-69d7-4aa9-b90a-2d8ff8567c42 | 05_Retrieve_req_res.json |
| 6 | Reshop_time_2330 | POST api/v2/Reissue/Reshop | 200 | 13191 | 39b1ffcb-d05b-43fc-93b7-3f8fab2588d3 | 06_Reshop_time_2330_req_res.json |
| 7 | Reshop_offset_plus4 | POST api/v2/Reissue/Reshop | 200 | 11074 | b14fb470-8420-4c5e-a7d3-b330d071c118 | 07_Reshop_offset_plus4_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-03T07:45:00
- PNR OYTLZC / gdsPNR "" (Book, UAE); tickets GF-722137052483(Booked)
- cleanup OYTLZC: Void 200 cid b3c4f772-b329-4305-bde6-e0f93191af2c ["722137052483:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
