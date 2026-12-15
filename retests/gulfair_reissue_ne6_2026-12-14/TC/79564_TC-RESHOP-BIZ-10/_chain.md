# 79564_TC-RESHOP-BIZ-10 - TC-RESHOP-BIZ-10 - A date change to an equal fare charges only the change penalty

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-10; #66441 bug patterns: GF-BUG-01
- **Verdict: BLOCKED**
- no equal-fare (920) ECONOMY SMART offer on D+37/D+31/D+44
- PNRs: SLOHJT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1305 | 6a4b1f73-b971-4501-aeb9-6dae080a3843 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5018 | 985ba016-0fd7-4d77-86b6-0a41aac398f7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 173 | e78d4ee7-5a80-411a-8dc7-c71d5c480a78 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40598 | a72cc60e-543a-4933-86aa-f2fd2226cb13 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9259 | d1160db4-014b-4454-85eb-56d50b9e4142 | 05_Retrieve_req_res.json |
| 6 | Reshop_D+37 | POST api/v2/Reissue/Reshop | 200 | 9821 | 3a515c1e-a881-49b6-a9db-e3a6857612a0 | 06_Reshop_D+37_req_res.json |
| 7 | Reshop_D+31 | POST api/v2/Reissue/Reshop | 200 | 11094 | cce40f76-ce5c-44bb-81c1-9ea9cc3c4338 | 07_Reshop_D+31_req_res.json |
| 8 | Reshop_D+44 | POST api/v2/Reissue/Reshop | 200 | 11696 | 5a02cbf4-541b-4377-ab97-375d4534fd44 | 08_Reshop_D+44_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLOHJT / gdsPNR "" (Book, UAE); tickets GF-722137052558(Booked)
- BLOCKED: no equal-fare (920) ECONOMY SMART offer on D+37/D+31/D+44
- cleanup SLOHJT: Void 200 cid ddc842c7-53b0-4394-8920-9d0a9484e8b7 ["722137052558:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
