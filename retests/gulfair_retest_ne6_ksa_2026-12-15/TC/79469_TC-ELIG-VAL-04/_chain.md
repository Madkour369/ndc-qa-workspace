# 79469_TC-ELIG-VAL-04 - TC-ELIG-VAL-04 - A missing "gdsPNR" field is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-ELIG-VAL-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBXIXE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "gdsPNR" field is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1259 | 0be2f779-fb99-468f-996f-c361d87f9ef8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5162 | c75c9020-8b7f-4106-bbcc-02e90e0aa33f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | c5b627cd-1f2d-4600-b85a-637d13a9524a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40100 | 27c60f8b-d931-49b6-b952-50da672028ed | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9486 | e940ed89-5909-4ce5-8c2e-f5d5ad2ea44c | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-04 | POST api/v2/Reissue/Eligibility | 200 | 3793 | 6668c915-f76e-4c45-bd06-3585f213a31c | 06_Eligibility_VAL-04_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBXIXE / gdsPNR "" (Book, KSA); tickets GF-722137053891(Booked)
- cleanup PBXIXE: Void 200 cid 138ffdba-b434-4989-a70d-274b6beac1f1 ["722137053891:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
