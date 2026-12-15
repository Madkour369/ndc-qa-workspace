# 79475_TC-RESHOP-VAL-01 - TC-RESHOP-VAL-01 - A missing "searchCriteria" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SearchCriteria: SearchCriteria must contain at least one journey.
- PNRs: SKTFKL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "searchCriteria" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1464 | dc6fe934-ba67-4362-841c-96d36e91dfbb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5139 | 03569946-2b0b-4822-8188-626433d73279 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 36cf5bdf-3553-4482-b57d-00ade394db69 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39169 | e2cc511c-a5ae-44f4-8038-f859eb689149 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10547 | 87f45d72-ece8-4ec9-bf65-e710f29de783 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-01 | POST api/v2/Reissue/Reshop | 400 | 125 | 52b40427-afe2-4aae-843a-919e20d408e4 | 06_Reshop_VAL-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKTFKL / gdsPNR "" (Book, UAE); tickets GF-722137052258(Booked)
- cleanup SKTFKL: Void 200 cid 60c50410-fc35-4a97-aacf-0161ae134f85 ["722137052258:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
