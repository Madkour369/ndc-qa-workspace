# 79467_TC-ELIG-VAL-02 - TC-ELIG-VAL-02 - A missing "credentialsSelector" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | CredentialsSelector: Select a valid CredentialsSelector
- PNRs: OXUEAX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "credentialsSelector" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1719 | 141c816a-2a7d-4762-a3b8-ab5420fc1d64 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5116 | 05f63376-f31c-40b3-aeec-a16a514cd31a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 598d2a5b-1eff-47b0-b3cb-5e54ac68c0b8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41712 | 3d050b22-4d4e-4b6f-a8a9-31bf5297ce74 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10362 | f87450c4-2651-473f-acd6-32a3dcbfda12 | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-02 | POST api/v2/Reissue/Eligibility | 400 | 123 | 1a5cbfac-61c3-48c9-960c-d68bc8bb3f3c | 06_Eligibility_VAL-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXUEAX / gdsPNR "" (Book, UAE); tickets GF-722137052370(Booked)
- cleanup OXUEAX: Void 200 cid 1ce1f2b4-3da4-400a-924d-2756db8bdd3a ["722137052370:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
