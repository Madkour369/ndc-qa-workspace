# 79634_TC-ELIG-SEC-09 - TC-ELIG-SEC-09 - Supplier names with changed case, padding or several suppliers are rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- "gulfair" 200, "GULFAIR" 200, " GulfAir " 200, "GulfAir,AJet" 409, "GulfAir AJet" 400
- PNRs: PAPZPG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | supplier "gulfair" rejected | FAIL | HTTP 200 |
| 2 | Eligibility | Security | supplier "GULFAIR" rejected | FAIL | HTTP 200 |
| 3 | Eligibility | Security | supplier " GulfAir " rejected | FAIL | HTTP 200 |
| 4 | Eligibility | Security | supplier "GulfAir,AJet" rejected | PASS | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SalamAir does not exists |
| 5 | Eligibility | Security | supplier "GulfAir AJet" rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.Supplier. Path: $.supplier / LineNumber: 0 / BytePositionInLine: 26. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1323 | 4e7cbe97-5118-4435-b439-40c21316ed7e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4941 | e3c33aeb-dcdf-4283-a476-4a15f8958835 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | a5ff682a-3fb2-458a-baa7-1201a18c55c0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37338 | 154da889-0a5d-4471-b85f-f81ab22158e5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8707 | b4ad7eed-6975-461f-b6dc-9b54c60a6abe | 05_Retrieve_req_res.json |
| 6 | Eligibility_supplier_gulfair | POST api/v2/Reissue/Eligibility | 200 | 3524 | c80bb7dc-266f-4640-94a8-7514655a49c4 | 06_Eligibility_supplier_gulfair_req_res.json |
| 7 | Eligibility_supplier_GULFAIR | POST api/v2/Reissue/Eligibility | 200 | 3622 | 90970aaa-b04d-446a-bc63-0258c28e7a20 | 07_Eligibility_supplier_GULFAIR_req_res.json |
| 8 | Eligibility_supplier_GulfAir | POST api/v2/Reissue/Eligibility | 200 | 3617 | ca6708b4-7397-4045-9f25-0f44750d1971 | 08_Eligibility_supplier_GulfAir_req_res.json |
| 9 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 409 | 118 | dcc6bdfa-dc5c-411c-a5d3-b541f64e2274 | 09_Eligibility_supplier_GulfAir_AJet_req_res.json |
| 10 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 400 | 116 | c30b31b4-2828-4fea-9200-e2862ec79cfe | 10_Eligibility_supplier_GulfAir_AJet_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PAPZPG / gdsPNR "" (Book, UAE); tickets GF-722137053711(Booked)
- cleanup PAPZPG: Void 200 cid 4641ce17-31aa-4852-bb3e-48babe31680d ["722137053711:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
