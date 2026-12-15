# TC-RI-REVIEW-BND-02 - TC-RI-REVIEW-BND-02 - A Review (Reprice) sent after the reissue search has aged 5, 15 and 30 minutes is accepted or rejected as expired

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RI-REVIEW-BND-02; #66441 bug patterns: -
- **Verdict: PASS**
- 5min 200, 15min 200, 30min 409
- PNRs: OXCEIP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Boundary | 5 min after Reshop: priced (200) or rejected as expired (4xx) | PASS | HTTP 200; payable 0 |
| 2 | Reprice | Boundary | 15 min after Reshop: priced (200) or rejected as expired (4xx) | PASS | HTTP 200; payable 0 |
| 3 | Reprice | Boundary | 30 min after Reshop: priced (200) or rejected as expired (4xx) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer expired at 2026-12-14T11:37:31Z. Run the reissue reshop again and select an offer from the new response. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1931 | d0dc4eec-fa41-48dc-b926-d3d1023ebf9c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5001 | 83ddf941-f81a-43e6-ae23-40dc31c122a2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 174 | edd7b024-d2c6-418f-9b1d-eef4d37514d6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38182 | 8574eb5f-d91e-4652-9854-aeab282924ae | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9707 | e75edb74-da96-444c-ad12-223b03ed4a60 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10036 | ba276840-160d-45b8-86f3-a1e649e760ea | 06_Reshop_req_res.json |
| 7 | Reprice_After5min | POST api/v2/Reissue/Reprice | 200 | 8736 | 88e52d52-b306-4897-9581-64f4bdbe746c | 07_Reprice_After5min_req_res.json |
| 8 | Reprice_After15min | POST api/v2/Reissue/Reprice | 200 | 9041 | a443ad91-3d14-40b3-b2f2-34e28bc7fc2d | 08_Reprice_After15min_req_res.json |
| 9 | Reprice_After30min | POST api/v2/Reissue/Reprice | 409 | 585 | 3f34c8ed-c18c-4c14-b71b-9091e212b593 | 09_Reprice_After30min_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXCEIP / gdsPNR "" (Book, UAE); tickets GF-722137052315(Booked)
- cleanup OXCEIP: Void 200 cid a9e6e53e-8802-432b-9c2e-3c329d038682 ["722137052315:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
