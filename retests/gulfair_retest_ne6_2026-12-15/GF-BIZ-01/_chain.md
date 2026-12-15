# GF-BIZ-01 - Eligibility and change penalty by fare family: Economy Light vs Economy Flex

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-03, TC-RI-DT-BIZ-05, TC-RI-DT-BIZ-06, TC-RI-PRICING-BIZ-02, TC-RI-PRICING-BIZ-03; #66441 bug patterns: #78793, #69240
- **Verdict: PASS**
- LIGHT (ECONOMY LIGHT): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 25 offers; same-family penalty 170 || FLEX (ECONOMY FLEX): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 10 offers; same-family penalty 0
- PNRs: RZUANK (voided/cancelled), ROFYVS (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Business Rule | LIGHT fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | Light fare: change penalty or not-changeable (TC-RI-DT-BIZ-05 / TC-RI-PRICING-BIZ-02) | PASS | isChangeable true; same-family penalties 170 (Light fares normally carry a change fee) |
| 3 | Eligibility | Business Rule | FLEX fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 4 | Reshop | Business Rule | Flex fare: change penalty 0 on same-family offers (TC-RI-DT-BIZ-03) | PASS | penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1498 | cbeaa36b-5a60-4af8-8270-bd38286d19ee | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5001 | 1321f9aa-77cb-4ef4-a777-99c1d1371de8 | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 534df3c4-b4ae-4e1a-b798-2042eb227558 | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 41245 | d6135848-20cd-4f6f-b13a-1912135dd3e0 | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9844 | 5c15f6a5-cbc6-4f0a-ac88-9df08c0e6045 | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4914 | 20e14c40-148d-43db-aed1-4b83674d678b | 06_LIGHT_Eligibility_req_res.json |
| 7 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 13848 | c765af97-0046-4809-9d23-94eeb92d198e | 07_LIGHT_Reshop_req_res.json |
| 8 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1458 | 1722b767-5512-4f00-a039-f4848195541e | 08_FLEX_Search_req_res.json |
| 9 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4910 | 557b8b4d-0dda-4f28-9253-d3720cab8ee4 | 09_FLEX_FareConfirm_req_res.json |
| 10 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 0b9afcd3-718b-44fc-a1e5-0cd0334cea15 | 10_FLEX_AddPassengerDetails_req_res.json |
| 11 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 38343 | 14e6b54a-b765-47e0-95bc-54e11b6be614 | 11_FLEX_Book_req_res.json |
| 12 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9374 | 4fbf1cde-4f64-44a5-854d-b18cfa0f18be | 12_FLEX_Retrieve_req_res.json |
| 13 | FLEX_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4016 | 2ba74d89-53c7-4a91-8c1b-0ad71c78f670 | 13_FLEX_Eligibility_req_res.json |
| 14 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 9817 | dadd4003-e15e-46e1-a22d-c9f2fb02eb9f | 14_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 870 AED ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- LIGHT_PNR RZUANK / gdsPNR "" (Book, UAE); tickets GF-722137053496(Booked)
- FLEX_offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FLEX_PNR ROFYVS / gdsPNR "" (Book, UAE); tickets GF-722137053604(Booked)
- cleanup RZUANK: Void 200 cid 389138e4-64e1-4464-b5c6-3935f2cb8e55 ["722137053496:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup ROFYVS: Void 200 cid 87d10a6a-0681-4470-80ac-5ed606f8681e ["722137053604:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
