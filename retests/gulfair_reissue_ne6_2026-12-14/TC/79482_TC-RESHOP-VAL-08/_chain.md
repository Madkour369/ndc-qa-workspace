# 79482_TC-RESHOP-VAL-08 - TC-RESHOP-VAL-08 - An invalid passengerTypeCode is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | request: The request field is required. | $.passengers[0].passengerTypeCode: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.PassengerTypeCodes. Path: $.passengers[0].passengerTypeCode | LineNumber: 0 | By
- PNRs: OYKFOU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | An invalid passengerTypeCode is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.passengers[0].passengerTypeCode: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.PassengerTypeCodes. Path: $.passengers[0].passengerTypeCode / LineNumber: 0 / By |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1399 | 13a73944-c107-4c76-9be0-e11023774d3f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5347 | 17de6214-ab7f-49e5-8e4d-46e4e7adbf73 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | d3fabef9-9359-4cdc-b049-0af7eccd20c2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41325 | 9d18f94d-096f-4856-ab9a-1d4390011df3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10453 | 8795c5c8-fb26-4df2-beba-94d90bf279e9 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-08 | POST api/v2/Reissue/Reshop | 400 | 119 | c3d4b494-1b48-4f68-96cd-a44c7fc2386f | 06_Reshop_VAL-08_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYKFOU / gdsPNR "" (Book, UAE); tickets GF-722137052269(Booked)
- cleanup OYKFOU: Void 200 cid 5d41ff5b-d8e6-45f2-b97e-c26386be7d20 ["722137052269:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
