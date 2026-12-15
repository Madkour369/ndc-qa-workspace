# 79592_TC-REPRICE-BND-02 - TC-REPRICE-BND-02 - Reprice after a 30-minute wait following Reshop is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-REPRICE-BND-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer expired at 2026-12-14T11:38:02Z. Run the reissue reshop again and select an offer from the new response.
- PNRs: SLIBDL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Boundary | Reprice 30 min after Reshop: priced (200) or rejected as expired (4xx), no server error | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer expired at 2026-12-14T11:38:02Z. Run the reissue reshop again and select an offer from the new response. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2204 | 05fee662-30bd-4c7a-9e09-b504560c2fc0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5346 | 688172c5-d47c-43d2-a78c-d77eaa4c04a2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | 7269e3e7-cc1d-4835-a278-8e7facc9dbb8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40443 | 86ad684f-7711-469b-9871-6e4aaaf3fbab | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8991 | ca2521cc-fd1b-4705-a73d-575d86508167 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10770 | ad4ed974-847f-488e-95a6-3cfe70e67751 | 06_Reshop_req_res.json |
| 7 | Reprice_After30min | POST api/v2/Reissue/Reprice | 409 | 695 | 6766291f-a049-47c4-848d-f6bb72b227c4 | 07_Reprice_After30min_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLIBDL / gdsPNR "" (Book, UAE); tickets GF-722137052316(Booked)
- waiting 30 minutes from 2026-12-14T11:18:03.958Z
- cleanup SLIBDL: Void 200 cid b180cf98-a59c-4d00-961c-af45deac3b2d ["722137052316:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
