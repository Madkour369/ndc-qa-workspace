# TC-RI-SEARCH-POS-12 - TC-RI-SEARCH-POS-12 - A date change on a connecting two-segment journey returns options with both segments re-planned consistently

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-SEARCH-POS-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPFZEN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | every offer: 2 segments, first on D+37, second departs after the first arrives | PASS | 0/40 inconsistent; e.g. GF505 DXB-BAH 2027-01-20T12:50:00 / GF71 BAH-CAI 2027-01-21T12:10:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2081 | ccb4b1af-9a07-49e7-a8cc-2690f4467a0a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5168 | dd9c5eaf-3db3-4b7e-8c77-788fa3f14165 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 149 | 6c94a06f-d9b5-4873-ad2d-077878da4959 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42962 | 3bedcc64-c86c-4c07-b86a-d214e81a334d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8616 | 26c4f95d-533f-4e8c-ad08-fd7073636b15 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9753 | 10207798-b509-4388-b7e1-6a2cb6e9f0e5 | 06_Reshop_req_res.json |

## Observations

- offer 1290 AED ECONOMY S ECONOMY SMART canBeHeld true: GF513 DXB-BAH 2027-01-13T23:35:00 | GF79 BAH-CAI 2027-01-14T01:05:00
- PNR OPFZEN / gdsPNR "" (Book, UAE); tickets GF-722137052620(Booked)
- cleanup OPFZEN: Void 200 cid 12050f5c-d830-4af9-b965-a36d75340dab ["722137052620:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
