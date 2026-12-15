# 79478_TC-RESHOP-VAL-04 - TC-RESHOP-VAL-04 - A missing "searchCriteria[0].date" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | NotEqualValidator: Date is required. | SearchCriteriaDateInPast: Each SearchCriteria date must be today or later.
- PNRs: SATGGB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "searchCriteria[0].date" field is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEqualValidator: Date is required. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1472 | e3e24913-7704-487a-b2a2-cc7200f0a07d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5151 | 57665330-eb1e-4f27-acab-4411d6a1c767 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 181 | 2da50bee-acee-4672-b39e-caee05b885af | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39594 | 9fb83643-13a5-4667-9a41-77d86bf73ba3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10190 | 38787cb8-8f81-418c-8c16-fd949f5af38a | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-04 | POST api/v2/Reissue/Reshop | 400 | 132 | f1412a56-abda-4fb4-93fa-dcfe71ee3b16 | 06_Reshop_VAL-04_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SATGGB / gdsPNR "" (Book, UAE); tickets GF-722137052270(Booked)
- cleanup SATGGB: Void 200 cid 0990e184-a769-49e8-9404-aa563eec2cea ["722137052270:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
