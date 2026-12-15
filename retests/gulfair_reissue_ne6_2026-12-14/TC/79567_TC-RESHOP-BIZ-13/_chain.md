# 79567_TC-RESHOP-BIZ-13 - TC-RESHOP-BIZ-13 - An Economy to Business upgrade offer charges the fare and tax difference

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-13; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPFHVN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | every Business offer: baseDifference > 0, taxDifference >= 0 | PASS | 0/10 off; e.g. base 2775 tax 0 payable 2775 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1569 | 46f71dc0-d88a-4c40-83c2-786d83bcdc3d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5087 | 1fbd6126-7ebc-465c-a4a3-54a135e170c4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | 761d0004-72d1-4726-adb1-368885a0c490 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40564 | ecdab360-de79-4751-bd42-523bc2b5e069 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11150 | d8c744b8-689d-4107-ba01-be3259ea7c69 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11870 | e44200f1-e924-4f21-87c0-76de90503e40 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPFHVN / gdsPNR "" (Book, UAE); tickets GF-722137052460(Booked)
- cleanup OPFHVN: Void 200 cid 1e102f8f-3ae1-42cd-b337-253966d3c8ab ["722137052460:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
