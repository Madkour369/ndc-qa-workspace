# 79416_TC-RESHOP-POS-08 - TC-RESHOP-POS-08 - Booking with 1 ADT + 1 CHD + 1 INF is reshopped when passengers lists the same types and counts

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYBBKP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1565 | f6d362f0-dcbe-48ff-897b-a2015802a52b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5741 | 370661c8-d61b-4a16-932f-998763cf0b23 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 282 | af46020f-0dd8-4d5c-80db-47305eb39ecf | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46783 | c09ce608-d16b-4a4c-b79b-90608f7b7a23 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 16132 | ba1fff45-ca0d-4ed9-a310-ceec72bbd72c | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11728 | c1846523-d4fd-4fb9-b9e1-be5d5b0826f7 | 06_Reshop_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYBBKP / gdsPNR "" (Book, UAE); tickets GF-722137052237(Booked), GF-722137052238(Booked), GF-722137052239(Booked)
- cleanup OYBBKP: Void 200 cid a6727722-e019-4dc4-af5e-b2e62b05077b ["722137052237:Voided","722137052238:Voided","722137052239:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
