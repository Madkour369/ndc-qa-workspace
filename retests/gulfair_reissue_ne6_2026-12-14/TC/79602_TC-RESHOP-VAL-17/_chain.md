# 79602_TC-RESHOP-VAL-17 - TC-RESHOP-VAL-17 - A numeric supplier value is rejected and never routes to another supplier

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-17; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 409 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupported: SabreNdc does not exists
- PNRs: OYZMYK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A numeric supplier value is rejected and never routes to another supplier | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SabreNdc does not exists |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1316 | ad1b73ec-6494-4f0d-a66d-36333bec10db | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5197 | d81c9a80-91b0-4280-aa6a-2d3938b41f18 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 4ed129b5-9b6f-4216-81cc-7955aed99397 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41463 | 5e0b24c8-1b58-4abc-a7c4-9e4952e08396 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9252 | 146b5375-39ff-4ed4-86d1-02bdaee837f5 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-17 | POST api/v2/Reissue/Reshop | 409 | 130 | 44a7a3e0-a956-49b8-8eac-72d9852db0be | 06_Reshop_VAL-17_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZMYK / gdsPNR "" (Book, UAE); tickets GF-722137052474(Booked)
- cleanup OYZMYK: Void 200 cid 89875e3f-e762-4a4a-9e92-b96fe7b210f5 ["722137052474:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
