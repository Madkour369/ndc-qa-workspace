# 79604_TC-ELIG-VAL-10 - TC-ELIG-VAL-10 - Field-name case and null versus missing fields give consistent results

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-10; #66441 bug patterns: -
- **Verdict: PASS**
- 400/400/200
- PNRs: OOHJIV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | pnr null and pnr missing give the same result | PASS | null: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. / missing: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. |
| 2 | Eligibility | Validation | field-name case "PNR" handled (no server error) | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1432 | 2ce1d144-2823-40a5-8698-49520a4c14f3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5100 | 63d34372-1b22-46c2-bf84-5dea89278c89 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 13964644-f1d9-4ca5-bbdb-730f177f0894 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39507 | f82a9ca5-6bc1-4463-8735-0c7f6e52be27 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10216 | cbc8c909-60cb-4122-a094-d5e0a2564b62 | 05_Retrieve_req_res.json |
| 6 | Eligibility_pnr_null | POST api/v2/Reissue/Eligibility | 400 | 132 | c176ba3d-cf31-4342-a7c8-a5fcbbd7ec02 | 06_Eligibility_pnr_null_req_res.json |
| 7 | Eligibility_pnr_missing | POST api/v2/Reissue/Eligibility | 400 | 134 | 80e94344-7142-4f02-9aee-1d6edc2b1ff7 | 07_Eligibility_pnr_missing_req_res.json |
| 8 | Eligibility_PNR_uppercase_key | POST api/v2/Reissue/Eligibility | 200 | 4127 | 41a2611d-f401-440c-85a1-4035f1847b1b | 08_Eligibility_PNR_uppercase_key_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOHJIV / gdsPNR "" (Book, UAE); tickets GF-722137052468(Booked)
- cleanup OOHJIV: Void 200 cid b11e2f73-69b4-421f-8253-fe005302e2e6 ["722137052468:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
