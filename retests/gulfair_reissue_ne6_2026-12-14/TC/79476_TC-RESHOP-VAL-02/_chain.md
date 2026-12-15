# 79476_TC-RESHOP-VAL-02 - TC-RESHOP-VAL-02 - A missing "searchCriteria[0].origin" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SearchCriteria[0].Origin: The Origin field is required.
- PNRs: SEGKTI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A missing "searchCriteria[0].origin" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: The Origin field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2101 | b1ccdb4b-e50c-4654-96dd-6a50b51df94c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5001 | 2fc7fa70-adab-47b2-88a1-a9f129225057 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | 0ebbbd18-ca7c-494a-90e5-8029a56e8e3b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41228 | 79ff366d-fd27-468f-bfd4-efcf90459bd5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9190 | a48c5faa-0482-4323-bebf-0001995bb262 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-02 | POST api/v2/Reissue/Reshop | 400 | 125 | 647cc9f3-d3ad-427a-99e8-855c2aa550b0 | 06_Reshop_VAL-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SEGKTI / gdsPNR "" (Book, UAE); tickets GF-722137052256(Booked)
- cleanup SEGKTI: Void 200 cid 7862f683-da15-4b46-a7ae-8ba2842da74a ["722137052256:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
