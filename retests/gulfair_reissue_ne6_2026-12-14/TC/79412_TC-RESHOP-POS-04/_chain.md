# 79412_TC-RESHOP-POS-04 - TC-RESHOP-POS-04 - Origin and destination change together returns offers for the new route

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPGSEJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 48 offers |
| 2 | Reshop | Positive | offers on the new route AUH-CAI | PASS | 48/48 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2330 | 298936de-8dd3-4548-82e9-0de89cda4547 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5299 | 3a8391cd-bd62-4298-9e11-de1e3a5502d0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 24bc5c83-4cfb-4b0c-a992-dd15a9bb15d9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40230 | 71f02e80-46e2-41d6-83c8-f47a78ed89af | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9858 | 5638ba53-def5-4418-991c-29110f2e8fb9 | 05_Retrieve_req_res.json |
| 6 | Search_Check_AUH-CAI | POST api/v2/FlightSearch/Search | 200 | 3458 | c93d6dae-ee65-40ea-bfab-3d1cea6501e1 | 06_Search_Check_AUH-CAI_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11103 | cb692326-ee9b-4bfd-b571-50a95bc652c9 | 07_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGSEJ / gdsPNR "" (Book, UAE); tickets GF-722137052332(Booked)
- cleanup OPGSEJ: Void 200 cid cbc5f02c-7554-4785-97f4-ec6163e9720c ["722137052332:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
