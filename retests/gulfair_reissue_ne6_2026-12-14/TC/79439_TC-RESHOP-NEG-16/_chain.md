# 79439_TC-RESHOP-NEG-16 - TC-RESHOP-NEG-16 - An invalid supplier value is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-16; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | request: The request field is required. | $.supplier: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.Supplier. Path: $.supplier | LineNumber: 0 | BytePositionInLine: 26.
- PNRs: OPFQKX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | An invalid supplier value is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.Supplier. Path: $.supplier / LineNumber: 0 / BytePositionInLine: 26. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1571 | 59f68643-6003-4358-b4ff-b5a1802c9a72 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5040 | 29b33d9f-8653-44ef-9ca6-59e399cf0322 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 9895ea66-c2cd-4dec-a31c-c2d3fcd9d3db | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40027 | 50523062-8f64-4c40-b0bf-c02136f1949e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10384 | 93e35c0e-7156-4995-bf72-802a117f466b | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-16 | POST api/v2/Reissue/Reshop | 400 | 141 | c11925a5-2ff8-4912-8c85-5309b3c8ebd5 | 06_Reshop_NEG-16_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPFQKX / gdsPNR "" (Book, UAE); tickets GF-722137052352(Booked)
- cleanup OPFQKX: Void 200 cid b98f0830-c6ae-4089-92d4-5f54d6130963 ["722137052352:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
