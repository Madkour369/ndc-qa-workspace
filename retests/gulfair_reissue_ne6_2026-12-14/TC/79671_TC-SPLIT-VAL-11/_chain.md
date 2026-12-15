# 79671_TC-SPLIT-VAL-11 - TC-SPLIT-VAL-11 - An empty-string or blank paxId is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-11; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/200
- PNRs: OYYAEF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | paxId "" rejected (4xx) (GF-BUG-22) | FAIL | HTTP 200; 18 offers |
| 2 | Reshop | Validation | paxId " " rejected (4xx) (GF-BUG-22) | FAIL | HTTP 200; 18 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3420 | fa3209e9-8ed6-461a-8800-3dfd54d2ee8d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4938 | d733717b-290c-428c-93a4-4fd2c518eddc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 150f7bfb-6db9-40d3-bbcd-7116b5a308db | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43694 | 4960baa1-9ba6-42b8-8a5b-e7642983dd48 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11862 | b7578569-b9e3-4de0-b7d5-ef233f24816b | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxIdEmpty | POST api/v2/Reissue/Reshop | 200 | 12243 | 64e68e62-bd06-44c4-a247-4aff7df76e60 | 06_Reshop_PaxIdEmpty_req_res.json |
| 7 | Reshop_PaxIdBlank | POST api/v2/Reissue/Reshop | 200 | 12258 | 4778dcfe-7ccb-463f-bba8-601bfaaf2106 | 07_Reshop_PaxIdBlank_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYYAEF / gdsPNR "" (Book, UAE); tickets GF-722137053087(Booked), GF-722137053088(Booked)
- cleanup OYYAEF: Void 200 cid f3f2feb1-9867-4f57-bef7-a90b376960f9 ["722137053087:Voided","722137053088:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
