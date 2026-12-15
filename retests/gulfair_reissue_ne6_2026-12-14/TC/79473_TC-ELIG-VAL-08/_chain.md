# 79473_TC-ELIG-VAL-08 - TC-ELIG-VAL-08 - An inactive or unknown credentialsSelector for the supplier is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-08; #66441 bug patterns: -
- **Verdict: PASS**
- XXX 400, OMN 400
- PNRs: OWNTZA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | credentialsSelector XXX rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI |
| 2 | Eligibility | Validation | credentialsSelector OMN rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1374 | 791fb67d-7357-4600-a3a9-e28ef4015e32 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7462 | caccce38-24a0-4155-84c3-bd8320c7fbb4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | f97c7c69-725b-43c5-afd8-12e8ea35df23 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39263 | 0488a26a-81aa-4605-89be-b5fe3ff9075f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9032 | 86cc9fd4-1400-4bb5-a86b-db6ef02b6bcd | 05_Retrieve_req_res.json |
| 6 | Eligibility_Selector_XXX | POST api/v2/Reissue/Eligibility | 400 | 119 | 20d85e4f-c234-41a0-85f0-af0b5f953d32 | 06_Eligibility_Selector_XXX_req_res.json |
| 7 | Eligibility_Selector_OMN | POST api/v2/Reissue/Eligibility | 400 | 121 | 212609d7-7214-4a99-8654-cb62f1d08546 | 07_Eligibility_Selector_OMN_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWNTZA / gdsPNR "" (Book, UAE); tickets GF-722137052265(Booked)
- cleanup OWNTZA: Void 200 cid bcab5084-ab85-4b10-a2d5-df56aed5f28f ["722137052265:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
