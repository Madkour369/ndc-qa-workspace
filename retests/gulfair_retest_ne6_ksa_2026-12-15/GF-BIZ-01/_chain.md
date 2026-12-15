# GF-BIZ-01 - Eligibility and change penalty by fare family: Economy Light vs Economy Flex

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-03, TC-RI-DT-BIZ-05, TC-RI-DT-BIZ-06, TC-RI-PRICING-BIZ-02, TC-RI-PRICING-BIZ-03; #66441 bug patterns: #78793, #69240
- **Verdict: PASS**
- LIGHT (ECONOMY LIGHT): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 23 offers; same-family penalty 169 || FLEX (ECONOMY FLEX): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 9 offers; same-family penalty 0
- PNRs: RULBBU (voided/cancelled), RPWADX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Business Rule | LIGHT fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | Light fare: change penalty or not-changeable (TC-RI-DT-BIZ-05 / TC-RI-PRICING-BIZ-02) | PASS | isChangeable true; same-family penalties 169 (Light fares normally carry a change fee) |
| 3 | Eligibility | Business Rule | FLEX fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 4 | Reshop | Business Rule | Flex fare: change penalty 0 on same-family offers (TC-RI-DT-BIZ-03) | PASS | penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1114 | 61fa42d8-5cda-4fd8-b935-4c604abd44e4 | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5144 | e1de717c-59d5-4060-b006-6f4f349ef3f6 | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 4ba3aaf3-0815-4646-81d3-d075cc5ef4a2 | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 40317 | a5700f81-7d4b-4a84-8ed1-e7fa405327d1 | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9597 | aa838353-5be1-4f3b-935d-c2358577fe90 | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4204 | 179ccbe7-c388-4038-9dfb-7492c15a5469 | 06_LIGHT_Eligibility_req_res.json |
| 7 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 9780 | 86ed12a4-2eb7-4ef7-9570-e2aa4358ef8b | 07_LIGHT_Reshop_req_res.json |
| 8 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1363 | b6451759-ba01-41e6-8582-98e50e7e3796 | 08_FLEX_Search_req_res.json |
| 9 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5421 | baa21587-ded2-4a95-8853-fe5d3d68832a | 09_FLEX_FareConfirm_req_res.json |
| 10 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | df190291-a38f-4bc5-bd98-b058c04c6c77 | 10_FLEX_AddPassengerDetails_req_res.json |
| 11 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 40663 | ece7c651-3987-434c-8bc5-0902b4061bb0 | 11_FLEX_Book_req_res.json |
| 12 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9278 | b7f649b2-770c-4f69-bcfe-175692a1cfad | 12_FLEX_Retrieve_req_res.json |
| 13 | FLEX_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3522 | f0c1bf62-622f-49bf-be03-20b7327c4114 | 13_FLEX_Eligibility_req_res.json |
| 14 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 10931 | b066b512-be8b-44c1-89a5-127ef25caa9a | 14_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 914 SAR ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- LIGHT_PNR RULBBU / gdsPNR "" (Book, KSA); tickets GF-722137053895(Booked)
- FLEX_offer 1109 SAR ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FLEX_PNR RPWADX / gdsPNR "" (Book, KSA); tickets GF-722137054050(Booked)
- cleanup RULBBU: Void 200 cid 559707b1-9582-45b1-a650-497f0f2c447e ["722137053895:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RPWADX: Void 200 cid d5822069-7914-415b-91b9-039c3ab2d6d9 ["722137054050:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
