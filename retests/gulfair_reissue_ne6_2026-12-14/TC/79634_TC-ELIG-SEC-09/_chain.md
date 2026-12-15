# 79634_TC-ELIG-SEC-09 - TC-ELIG-SEC-09 - Supplier names with changed case, padding or several suppliers are rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-09; #66441 bug patterns: -
- **Verdict: FAIL**
- "gulfair" 200, "GULFAIR" 200, " GulfAir " 200, "GulfAir,AJet" 409, "GulfAir AJet" 400
- PNRs: OPGRAC (voided/cancelled)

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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1334 | 3eb9fe19-fb6f-4b56-9dd3-af10c815af56 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5037 | a39e6867-23fe-47fa-a0c0-fff1810c6e29 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | f39433ab-032d-4632-aed4-1671a0f19118 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40160 | 5c45efa4-322b-4bd6-a345-bade6828ba06 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9723 | 2359c9ab-4c26-4333-b661-df1baf9d996d | 05_Retrieve_req_res.json |
| 6 | Eligibility_supplier_gulfair | POST api/v2/Reissue/Eligibility | 200 | 4878 | 126f4a85-efd5-48b3-8e12-987331ddc318 | 06_Eligibility_supplier_gulfair_req_res.json |
| 7 | Eligibility_supplier_GULFAIR | POST api/v2/Reissue/Eligibility | 200 | 5053 | 27d34004-d57b-4517-a3ca-274b87e138b8 | 07_Eligibility_supplier_GULFAIR_req_res.json |
| 8 | Eligibility_supplier_GulfAir | POST api/v2/Reissue/Eligibility | 200 | 4026 | 5785ef61-409d-45df-8de7-c453f7cca66b | 08_Eligibility_supplier_GulfAir_req_res.json |
| 9 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 409 | 125 | 0ab73c2b-adcc-4074-8f64-36289b6b6693 | 09_Eligibility_supplier_GulfAir_AJet_req_res.json |
| 10 | Eligibility_supplier_GulfAir_AJet | POST api/v2/Reissue/Eligibility | 400 | 124 | a061e1f2-9372-49cb-b1ad-8fb81d324a39 | 10_Eligibility_supplier_GulfAir_AJet_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGRAC / gdsPNR "" (Book, UAE); tickets GF-722137052487(Booked)
- cleanup OPGRAC: Void 200 cid cb947da3-ba76-48ac-8bc0-141f6aed1bf6 ["722137052487:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
