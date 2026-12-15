# 79603_TC-RESHOP-VAL-18 - TC-RESHOP-VAL-18 - Passenger count as a string, a decimal or an overflowing integer is rejected with 400

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-18; #66441 bug patterns: -
- **Verdict: FAIL**
- string 200, decimal 400, overflow 400
- PNRs: OONKBX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | count string -> 400 | FAIL | HTTP 200 |
| 2 | Reshop | Validation | count decimal -> 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.passengers[0].count: The JSON value could not be converted to System.Int32. Path: $.passengers[0].count / LineNumber: 0 / BytePositionInLine: 327. |
| 3 | Reshop | Validation | count overflow -> 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.passengers[0].count: The JSON value could not be converted to System.Int32. Path: $.passengers[0].count / LineNumber: 0 / BytePositionInLine: 344. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1489 | 2a6c6db6-c2db-48dd-820e-bbeda1e993ff | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5058 | 9c1fbd42-e48f-4c1e-b917-7801f4ada092 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 21b41b58-bba3-4a70-9d6b-6983ac81d367 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41432 | b940693b-0511-4ae1-b5c9-22bde74432ff | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10064 | 58ed6a29-6e6e-497e-b52f-5a5c38517716 | 05_Retrieve_req_res.json |
| 6 | Reshop_count_string | POST api/v2/Reissue/Reshop | 200 | 10693 | 5622d99e-21ed-4b29-9967-d0ce441d449c | 06_Reshop_count_string_req_res.json |
| 7 | Reshop_count_decimal | POST api/v2/Reissue/Reshop | 400 | 139 | 0f8062a9-cd8b-430b-9adb-08d7bfce3927 | 07_Reshop_count_decimal_req_res.json |
| 8 | Reshop_count_overflow | POST api/v2/Reissue/Reshop | 400 | 185 | f57c17db-0ad6-494c-8feb-c63afa7a53eb | 08_Reshop_count_overflow_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OONKBX / gdsPNR "" (Book, UAE); tickets GF-722137052489(Booked)
- cleanup OONKBX: Void 200 cid cc6ee3d6-4b41-436f-944c-ebe62667e49a ["722137052489:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
