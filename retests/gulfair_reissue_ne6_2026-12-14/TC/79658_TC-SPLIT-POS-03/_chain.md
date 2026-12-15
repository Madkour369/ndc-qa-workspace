# 79658_TC-SPLIT-POS-03 - TC-SPLIT-POS-03 - paxIds that cover every passenger are accepted as a whole-booking reissue

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SDBWCV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with offers priced for both adults | PASS | HTTP 200; ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1526 | 2a9f0fa2-8f12-4c42-b25d-9a7ee0d58070 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5203 | 6440353c-6121-440d-823a-4ff333891022 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | d7628de4-a2ac-4d12-a31c-58a5a366259e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42360 | 4342528c-f783-4233-a69d-d41545484d76 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10686 | 5558eecd-fa2f-4ae1-8330-52f582941914 | 05_Retrieve_req_res.json |
| 6 | Reshop_AllPaxIds | POST api/v2/Reissue/Reshop | 200 | 10215 | 246f17b4-0064-4231-97e8-5c2daf5846db | 06_Reshop_AllPaxIds_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SDBWCV / gdsPNR "" (Book, UAE); tickets GF-722137052902(Booked), GF-722137052903(Booked)
- cleanup SDBWCV: Void 200 cid b48a726b-e362-4f0a-a131-a7aaf5d7738d ["722137052902:Voided","722137052903:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
