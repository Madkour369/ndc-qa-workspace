# 79461_TC-ELIG-BND-01 - TC-ELIG-BND-01 - A lowercase pnr is handled (no server error)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-ELIG-BND-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYBOLW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Boundary | A lowercase pnr is handled (no server error) | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1437 | 216aa4cf-9612-415c-9e2d-ed0b2e112018 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5113 | bd244af0-cc91-45dc-9622-bf68584a0be2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 05882651-7d6c-4a09-9f60-d635f4fe091c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40391 | 84d0439c-1c1d-4e71-a951-359d7dc82129 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10943 | 88a43fe7-3424-4337-acfe-43e009a8d607 | 05_Retrieve_req_res.json |
| 6 | Eligibility_BND-01 | POST api/v2/Reissue/Eligibility | 200 | 4867 | 01d246d7-bb6c-44e6-8c43-543873a6862a | 06_Eligibility_BND-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYBOLW / gdsPNR "" (Book, UAE); tickets GF-722137052372(Booked)
- cleanup OYBOLW: Void 200 cid 402538e7-7398-4c35-bd0f-25a8c8201f2a ["722137052372:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
