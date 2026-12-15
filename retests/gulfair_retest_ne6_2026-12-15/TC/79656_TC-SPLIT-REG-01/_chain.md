# 79656_TC-SPLIT-REG-01 - TC-SPLIT-REG-01 - A supplier without split support returns isSplitSupported = false

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-SPLIT-REG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- {"isChangeable":true}
- PNRs: PISEPO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Regression | isChangeable = true and isSplitSupported = false (DTO rev 3) | FAIL | HTTP 200 {"isChangeable":true} (isSplitSupported absent) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1334 | 6d858f7a-4f5c-4a48-a94d-e4ac01dd5c9e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5071 | 3dba319a-f2e4-42f2-9ed6-7c23debfbf66 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 279 | 0e724ab8-e870-48b0-a692-9933154ada74 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46470 | 76d742fe-fac8-4d9b-8b93-c5b15499876a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10748 | e308303f-d15e-4d88-a6ea-3739bf172161 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4070 | 389eccc5-1a8b-4039-9977-e4b08d52d085 | 06_Eligibility_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PISEPO / gdsPNR "" (Book, UAE); tickets GF-722137053601(Booked), GF-722137053602(Booked)
- cleanup PISEPO: Void 200 cid 4de32e30-a4e2-4acc-8ccd-862026587440 ["722137053601:Voided","722137053602:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
