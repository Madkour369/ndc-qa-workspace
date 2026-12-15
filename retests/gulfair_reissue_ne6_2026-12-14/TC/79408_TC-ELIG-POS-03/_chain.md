# 79408_TC-ELIG-POS-03 - TC-ELIG-POS-03 - Ticketed ADT + CHD + INF booking: isChangeable = true

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-ELIG-POS-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SCQYCY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | HTTP 200 and isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2316 | fecbd762-0967-4d31-83b1-c04af729fd02 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5265 | 055481fe-800b-4177-92ce-f811353f400f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 167 | 6529333d-f05f-4900-b751-478ce9ed9d56 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45222 | 0929764c-c0f2-4445-99e2-b300af68391b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10604 | 87871d62-9b3c-4147-8efe-5e55497f7a07 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3903 | 58cbf145-74e6-40f1-815a-ad7b1653cc1c | 06_Eligibility_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SCQYCY / gdsPNR "" (Book, UAE); tickets GF-722137052322(Booked), GF-722137052323(Booked), GF-722137052324(Booked)
- cleanup SCQYCY: Void 200 cid 7877ec28-28e5-484d-8028-62303825b0a8 ["722137052322:Voided","722137052323:Voided","722137052324:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
