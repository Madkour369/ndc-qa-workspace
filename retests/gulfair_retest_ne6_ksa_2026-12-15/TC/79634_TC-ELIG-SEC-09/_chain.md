# 79634_TC-ELIG-SEC-09 - TC-ELIG-SEC-09 - Supplier names with changed case, padding or several suppliers are rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-ELIG-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- "gulfair" 200, "GULFAIR" 200, " GulfAir " 200, "GulfAir,AJet" 409, "GulfAir AJet" 400
- PNRs: RVOYLQ (voided/cancelled)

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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1275 | a0481329-4d6d-4535-8d94-64510f9cbd57 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5226 | 569d867c-d045-4f6b-941d-bb459d92e2b5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 209 | db093453-edb0-4012-acda-96befa0c0b1f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37787 | 9b574d79-40c7-4a25-bd68-cc1362827a9d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8404 | 18806dd8-30da-414d-8b9b-fed3facf868d | 05_Retrieve_req_res.json |
| 6 | Eligibility_supplier_gulfair | POST api/v2/Reissue/Eligibility | 200 | 3392 | 2da3b909-7d37-4550-956b-479433f62b1e | 06_Eligibility_supplier_gulfair_req_res.json |
| 7 | Eligibility_supplier_GULFAIR | POST api/v2/Reissue/Eligibility | 200 | 3404 | a165a34f-01b9-4a86-87e8-979de106e405 | 07_Eligibility_supplier_GULFAIR_req_res.json |
| 8 | Eligibility_supplier_GulfAir | POST api/v2/Reissue/Eligibility | 200 | 3502 | 08309277-71eb-4c20-8afb-26eb9773d90c | 08_Eligibility_supplier_GulfAir_req_res.json |
| 9 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 409 | 122 | 9127efd2-5877-481e-ac0e-6e81ef613aa2 | 09_Eligibility_supplier_GulfAir_AJet_req_res.json |
| 10 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 400 | 116 | d79f2b69-3898-46a4-b254-08456838a76b | 10_Eligibility_supplier_GulfAir_AJet_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RVOYLQ / gdsPNR "" (Book, KSA); tickets GF-722137053899(Booked)
- cleanup RVOYLQ: Void 200 cid 35728714-b694-4c8d-9a72-f3458b39009e ["722137053899:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
