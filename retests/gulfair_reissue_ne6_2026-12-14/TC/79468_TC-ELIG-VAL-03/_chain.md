# 79468_TC-ELIG-VAL-03 - TC-ELIG-VAL-03 - A missing "pnr" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | NotEmptyValidator: PNR is required.
- PNRs: OZQXKT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "pnr" field is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1402 | 10f3abb1-c3ed-4d93-8329-e4fa477e1a61 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5543 | 657d3342-1131-46f9-95d5-a03c976d64c0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | 41feaf63-32e4-4a75-8660-4a9eeb36d101 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40894 | 5b3b3011-395d-44c4-9f56-3d0468a8c4a5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9225 | 702d49f3-7eb7-497b-857c-274aa6088e2f | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-03 | POST api/v2/Reissue/Eligibility | 400 | 131 | 655e3a94-c863-407a-b3f9-09fb031dcf26 | 06_Eligibility_VAL-03_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZQXKT / gdsPNR "" (Book, UAE); tickets GF-722137052358(Booked)
- cleanup OZQXKT: Void 200 cid d6364949-2d4a-4d84-bec9-1083d10365af ["722137052358:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
