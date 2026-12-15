# 79594_TC-RESHOP-VAL-16 - TC-RESHOP-VAL-16 - A date with a time part or a time-zone offset searches the intended local day

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-16; #66441 bug patterns: -
- **Verdict: PASS**
- time_2330 200, offset_plus4 200
- PNRs: PANDNX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | time_2330: no server error and offers depart on 2027-01-11 | PASS | HTTP 200; departure days 2027-01-11 |
| 2 | Reshop | Validation | offset_plus4: no server error and offers depart on 2027-01-11 | PASS | HTTP 200; departure days 2027-01-11 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1713 | 66662cc8-863c-48fc-b248-18f1e7940855 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5241 | 328dbeb4-1142-46b7-b453-75f273083540 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | 65a6828a-58fb-4bfb-b26a-a94069f27079 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40419 | fbe89cb1-eddb-4fc9-9994-23dd3fd6ad0e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9842 | 2b717a5a-6e03-48c8-98db-7d0ac59f4592 | 05_Retrieve_req_res.json |
| 6 | Reshop_time_2330 | POST api/v2/Reissue/Reshop | 200 | 12558 | a68973ad-84a5-49a5-9d5a-395357d5cba8 | 06_Reshop_time_2330_req_res.json |
| 7 | Reshop_offset_plus4 | POST api/v2/Reissue/Reshop | 200 | 11578 | 3673175d-1adb-42d2-99ff-01b0a0a3a2a5 | 07_Reshop_offset_plus4_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-04T07:35:00
- PNR PANDNX / gdsPNR "" (Book, UAE); tickets GF-722137053606(Booked)
- cleanup PANDNX: Void 200 cid c24f3dbf-4f0f-4fcf-b3c7-2f9cc99ef0c2 ["722137053606:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
