# 79469_TC-ELIG-VAL-04 - TC-ELIG-VAL-04 - A missing "gdsPNR" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OOJHYN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "gdsPNR" field is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1303 | fefe24e2-6b78-448e-a180-b94f87da8845 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5030 | 18873f1f-6806-4bc2-8692-de2f98831d44 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 056597be-cb4b-4bb8-81f8-257d53c4a4ed | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40367 | 5e8c9458-e723-4ed1-8096-27f3c36931d2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10095 | f4f4a9be-1764-4610-9c02-0d6b060061fc | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-04 | POST api/v2/Reissue/Eligibility | 200 | 5854 | 50ebd405-4880-4144-9279-7eb3ed1d6911 | 06_Eligibility_VAL-04_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOJHYN / gdsPNR "" (Book, UAE); tickets GF-722137052385(Booked)
- cleanup OOJHYN: Void 200 cid 77070e8f-cb7c-414a-8cc5-4bc8b42a189c ["722137052385:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
