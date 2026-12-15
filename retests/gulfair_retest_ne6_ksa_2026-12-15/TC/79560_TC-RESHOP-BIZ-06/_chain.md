# 79560_TC-RESHOP-BIZ-06 - TC-RESHOP-BIZ-06 - modifyPrice.taxesAndFees lists the original ticket taxes credited as negative amounts

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PHRMBU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | credited (negative) original taxes listed | FAIL | taxesAndFees [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1302 | 825b3972-4f6d-4380-8ac1-3d40b9c0b145 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5446 | 5bb6bab5-a99e-4d08-ab9f-43c0ae0add0f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 18a58f55-6e28-4fc3-95d7-3b46e8bf2e52 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39021 | f6888992-b81c-48f0-963f-a0a80dc06d3b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9641 | 7b266e5d-e4fa-4647-9de4-20a783b83c54 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9367 | a5db9be2-09f9-4957-9bdc-6a8284a323af | 06_Reshop_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PHRMBU / gdsPNR "" (Book, KSA); tickets GF-722137054053(Booked)
- cleanup PHRMBU: Void 200 cid 42a0a861-ab2e-4c28-b93a-d8ca40e8faa6 ["722137054053:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
