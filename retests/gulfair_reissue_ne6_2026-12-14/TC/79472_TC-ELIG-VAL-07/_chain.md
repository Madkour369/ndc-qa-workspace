# 79472_TC-ELIG-VAL-07 - TC-ELIG-VAL-07 - A numeric pnr (wrong type) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | request: The request field is required. | $.pnr: The JSON value could not be converted to System.String. Path: $.pnr | LineNumber: 0 | BytePositionInLine: 62.
- PNRs: OZTAMJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A numeric pnr (wrong type) is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.pnr: The JSON value could not be converted to System.String. Path: $.pnr / LineNumber: 0 / BytePositionInLine: 62. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1449 | 070d5718-29cf-4bd0-a4de-863167255fe8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4996 | bba9e6b0-7451-4958-ac14-48b85b154041 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | a0972d5d-a933-4128-a5e3-e6e7f66d40eb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39427 | 7b6bb91f-0174-44c5-aa78-2ce94680f6f2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11863 | 72bb526b-8ba6-4384-80b1-92298dfeef66 | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-07 | POST api/v2/Reissue/Eligibility | 400 | 120 | 77aab986-5972-4e62-8cb4-24e0a511d7f0 | 06_Eligibility_VAL-07_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZTAMJ / gdsPNR "" (Book, UAE); tickets GF-722137052257(Booked)
- cleanup OZTAMJ: Void 200 cid 80008bfc-ee6e-455e-a587-86a2a76b0148 ["722137052257:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
