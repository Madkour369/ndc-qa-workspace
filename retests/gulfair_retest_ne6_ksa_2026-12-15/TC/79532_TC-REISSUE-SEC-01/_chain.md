# 79532_TC-REISSUE-SEC-01 - TC-REISSUE-SEC-01 - Error responses do not expose supplier credentials or raw supplier payloads

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-REISSUE-SEC-01; #66441 bug patterns: GF-BUG-04
- **Verdict: FAIL**
- 409/409/400
- PNRs: RZLFBX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Security | no raw supplier payload / credentials in error bodies | FAIL | Reshop 409 raw=true; Reshop 409 raw=true; Eligibility 400 raw=false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1222 | 7f7f6d90-8408-478b-aae3-042dfba1f5bf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5138 | aeb70f59-3f43-45ee-a780-993526e4f869 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 26a0c038-ff6e-4eb0-aa60-2b150c8df464 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39082 | 383bf681-1d27-4219-9955-8393ae22257f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8670 | 1f59f1d1-f501-4d3d-b47b-334f07b7f89e | 05_Retrieve_req_res.json |
| 6 | Reshop_D+361_SupplierError | POST api/v2/Reissue/Reshop | 409 | 8306 | 232ab134-c9d8-4ffa-b762-930d823f7662 | 06_Reshop_D+361_SupplierError_req_res.json |
| 7 | Reshop_ZZZ_SupplierError | POST api/v2/Reissue/Reshop | 409 | 8224 | 8804d55f-d75b-4942-afb0-f19eb80fd2ec | 07_Reshop_ZZZ_SupplierError_req_res.json |
| 8 | Eligibility_WrongToken | POST api/v2/Reissue/Eligibility | 400 | 133 | 0d38829d-160f-46ad-946e-9232ff060a17 | 08_Eligibility_WrongToken_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RZLFBX / gdsPNR "" (Book, KSA); tickets GF-722137054054(Booked)
- cleanup RZLFBX: Void 200 cid 83a9cdac-b0e5-44d2-a54b-cdf7a1ae7229 ["722137054054:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
