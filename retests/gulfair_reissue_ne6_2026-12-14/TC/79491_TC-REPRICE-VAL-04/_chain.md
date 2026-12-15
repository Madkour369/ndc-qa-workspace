# 79491_TC-REPRICE-VAL-04 - TC-REPRICE-VAL-04 - A missing "selectedOfferId" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-REPRICE-VAL-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SelectedOfferId: The SelectedOfferId field is required.
- PNRs: OYHVCF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Validation | A missing "selectedOfferId" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1297 | ea79d887-66d5-4caa-a92e-afe8e6695206 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4956 | 6a82cb20-4d48-4ba3-a4f3-c75a624250f1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 28e00e24-a676-4234-be40-72fc992582d5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41151 | b7582b54-8893-41c8-a592-78a01eaf7825 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10082 | 7dca6080-6511-4d68-8152-529e44965778 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9141 | 06b67116-e49d-46a7-94a9-abd630c78404 | 06_Reshop_req_res.json |
| 7 | Reprice_VAL-04 | POST api/v2/Reissue/Reprice | 400 | 123 | 3ad1b34d-a67b-4675-aa17-0c5bd4bc98d7 | 07_Reprice_VAL-04_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHVCF / gdsPNR "" (Book, UAE); tickets GF-722137052274(Booked)
- cleanup OYHVCF: Void 200 cid bdea5d72-2427-4830-bb5c-af8cce042c5e ["722137052274:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
