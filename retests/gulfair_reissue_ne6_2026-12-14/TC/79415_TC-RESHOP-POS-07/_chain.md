# 79415_TC-RESHOP-POS-07 - TC-RESHOP-POS-07 - Booking with 1 ADT + 1 INF is reshopped when passengers lists the same types and counts

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SIPVFL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1747 | c944a993-0303-41cb-8f57-41697186ef5a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5367 | d1a80a8a-d319-4440-8372-d0d85a9bee8f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 85ae6c8e-1098-4ca8-9ee8-98ae73c84225 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47267 | c16f8976-8f70-431e-a0a0-18ca5bf2405f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11153 | 8c7b9829-a75f-4603-b119-3505f9c3bf23 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10632 | 74540e9e-ce58-4455-a42d-aa28fef09bac | 06_Reshop_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SIPVFL / gdsPNR "" (Book, UAE); tickets GF-722137052329(Booked), GF-722137052330(Booked)
- cleanup SIPVFL: Void 200 cid e05679ee-e863-4994-a377-6241564c26ed ["722137052329:Voided","722137052330:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
