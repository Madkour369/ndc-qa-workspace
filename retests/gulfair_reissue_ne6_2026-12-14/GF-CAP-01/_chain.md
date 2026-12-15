# GF-CAP-01 - Capability: supplier value variants, V1 has no Reissue, Search carries no reissue data

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RI-CAP-02, TC-RI-CAP-04, TC-RI-REG-04, TC-RI-REG-05; #66441 bug patterns: -
- **Verdict: PASS**
- capability
- PNRs: none

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Search+Eligibility | Validation | supplier "GulfAir" accepted consistently by Search and Reissue (TC-RI-CAP-02) | PASS | Search HTTP 200; Eligibility HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provi |
| 2 | Search | Regression | new-booking Search has no reissue-only data (modifyPrice) (TC-RI-REG-04) | PASS | 0/25 offers with modifyPrice |
| 3 | Search+Eligibility | Validation | supplier "gulfair" accepted consistently by Search and Reissue (TC-RI-CAP-02) | PASS | Search HTTP 200; Eligibility HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provi |
| 4 | Search+Eligibility | Validation | supplier "GULFAIR" accepted consistently by Search and Reissue (TC-RI-CAP-02) | PASS | Search HTTP 200; Eligibility HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provi |
| 5 | Search+Eligibility | Validation | supplier "Gulf Air" accepted consistently by Search and Reissue (TC-RI-CAP-02) | PASS | Search HTTP 400 1001 / Validation errors occurred. Please check your request. / airSearchRequestDto: The airSearchRequestDto fi; Eligibility HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |
| 6 | Search+Eligibility | Validation | supplier "GulfAirV17" accepted consistently by Search and Reissue (TC-RI-CAP-02) | PASS | Search HTTP 400 1001 / Validation errors occurred. Please check your request. / airSearchRequestDto: The airSearchRequestDto fi; Eligibility HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be conve |
| 7 | V1 Reissue | Regression | V1 has no Reissue endpoint (404) (TC-RI-REG-05) | PASS | HTTP 404  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_supplier_GulfAir | POST api/v2/FlightSearch/Search | 200 | 2467 | ae0d40fd-4a75-4e10-b107-bd2a064d8ca6 | 01_Search_supplier_GulfAir_req_res.json |
| 2 | Eligibility_supplier_GulfAir | POST api/v2/Reissue/Eligibility | 400 | 134 | 40898752-b7ab-4a50-8166-b55d512d3dcd | 02_Eligibility_supplier_GulfAir_req_res.json |
| 3 | Search_supplier_gulfair | POST api/v2/FlightSearch/Search | 200 | 1370 | fe67c0c8-25b5-4c1c-aeda-05da2c4e6e54 | 03_Search_supplier_gulfair_req_res.json |
| 4 | Eligibility_supplier_gulfair | POST api/v2/Reissue/Eligibility | 400 | 157 | 65d2058b-f505-45b2-a3d8-664c4fd1c0e8 | 04_Eligibility_supplier_gulfair_req_res.json |
| 5 | Search_supplier_GULFAIR | POST api/v2/FlightSearch/Search | 200 | 1484 | dd161b87-752e-40d2-b08f-8ebc77bd2cd4 | 05_Search_supplier_GULFAIR_req_res.json |
| 6 | Eligibility_supplier_GULFAIR | POST api/v2/Reissue/Eligibility | 400 | 141 | 88059ae8-700c-4673-9759-26537c66bff6 | 06_Eligibility_supplier_GULFAIR_req_res.json |
| 7 | Search_supplier_Gulf_Air | POST api/v2/FlightSearch/Search | 400 | 122 | 8755f58f-b7d0-4271-90c8-2c4b11f14bf8 | 07_Search_supplier_Gulf_Air_req_res.json |
| 8 | Eligibility_supplier_Gulf_Air | POST api/v2/Reissue/Eligibility | 400 | 124 | 2b4e9855-489e-43f3-8c2c-31174fd6da38 | 08_Eligibility_supplier_Gulf_Air_req_res.json |
| 9 | Search_supplier_GulfAirV17 | POST api/v2/FlightSearch/Search | 400 | 127 | b799bd0e-652a-4c24-8a19-1045c2e9819a | 09_Search_supplier_GulfAirV17_req_res.json |
| 10 | Eligibility_supplier_GulfAirV17 | POST api/v2/Reissue/Eligibility | 400 | 209 | 088e31b8-f455-4968-a2fa-7c9ee4568177 | 10_Eligibility_supplier_GulfAirV17_req_res.json |
| 11 | V1_Reissue_Eligibility | POST api/v1/Reissue/Eligibility | 404 | 120 | 3747f5cb-99d1-4bd3-af21-2065a843dd9f | 11_V1_Reissue_Eligibility_req_res.json |

## Observations

