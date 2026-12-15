# 79588_TC-RETRIEVE-INT-02 - TC-RETRIEVE-INT-02 - Pre-reissue gdsPNR and bookingToken still work for Retrieve, Eligibility and Void after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-RETRIEVE-INT-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHMZQ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Integration | old ids: Retrieve 200 | PASS | HTTP 200 |
| 2 | Eligibility | Integration | old ids: Eligibility 200 | PASS | HTTP 200 {"isChangeable":true} |
| 3 | Void | Integration | old ids: Void accepted (200) or rejected for the reissued-ticket rule only, not for the ids | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Void not allowed on exchanged ticket. Please contact airline |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1520 | 00a27ae8-ee9a-47ae-b7cc-b49ee898ddaa | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5017 | 12f31cbc-0fd0-417e-9e33-762d60408f27 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | de5516bc-6bd4-4d8a-9d7b-2be413f31a47 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41208 | 71b5c6d5-38fd-4ab2-862c-dd127f1e2961 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11982 | bc2b00d2-db9f-4db0-a8bc-2640f42b6bf1 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12316 | f4c4ff55-8608-4d38-ac70-d06683534602 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12249 | 9dc24e53-2502-47f1-8bac-1cf0b38c0c5d | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9599 | adb47af4-36ff-41cc-84a8-922519f67afb | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36076 | 1aed0448-509d-49bf-a1b5-2fc7ee9f72d4 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9899 | ddd81271-c82b-4367-aa4c-b3a6262ba686 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_OldToken | POST api/v2/FlightBooking/Retrieve | 200 | 10657 | 375ae5c0-686f-413e-b2bb-fa486ee81320 | 11_Retrieve_OldToken_req_res.json |
| 12 | Eligibility_OldToken | POST api/v2/Reissue/Eligibility | 200 | 4584 | 8f8bf7e5-3852-44f9-8ff6-44378e5a918b | 12_Eligibility_OldToken_req_res.json |
| 13 | Void_OldToken | POST api/v2/FlightBooking/Void | 409 | 2761 | 121805be-7c13-4b79-9262-ae6893e52bf8 | 13_Void_OldToken_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHMZQ / gdsPNR "" (Book, UAE); tickets GF-722137052461(Booked)
- bookingToken changed by Exchange: true
- cleanup OYHMZQ: first Void 409 (cid 69319f10-eb99-4150-9c3e-0c12c28cccd3), retry after 20 s 409 (cid fafff2fc-b45c-4e42-b927-db2cc0f68dbc)
- cleanup OYHMZQ: Void 409 cid fafff2fc-b45c-4e42-b927-db2cc0f68dbc ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
