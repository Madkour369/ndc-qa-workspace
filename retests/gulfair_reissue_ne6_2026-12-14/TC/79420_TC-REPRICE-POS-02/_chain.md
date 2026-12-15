# 79420_TC-REPRICE-POS-02 - TC-REPRICE-POS-02 - Repricing a non-first Reshop offer returns that offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-REPRICE-POS-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SKIKQD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Positive | selectedOffer is the chosen offer (same flights, family, total) | PASS | chosen GF501 DXB-BAH 2027-01-20T07:45:00 FALCON GOLD FLEX / repriced GF501 DXB-BAH 2027-01-20T07:45:00 FALCON GOLD FLEX |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1545 | 2a4bea54-1914-4a47-8735-14de85b25717 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5218 | 893433a9-4d9e-4334-b456-2f8579d350eb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | a051c945-1cce-4b22-9e31-e85ef86ac274 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41103 | cf7fcdb2-b002-45cc-87de-95b304802489 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10068 | eeb828e9-3283-47b5-b8bb-1fd25eb3c957 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12151 | ed0972fa-2003-4b7b-a664-e214b7a23f09 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8333 | 14f3eee9-d936-4adb-b1c5-dd8f8632626f | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKIKQD / gdsPNR "" (Book, UAE); tickets GF-722137052241(Booked)
- cleanup SKIKQD: Void 200 cid a92e520a-efce-473e-b354-c4253621a421 ["722137052241:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
