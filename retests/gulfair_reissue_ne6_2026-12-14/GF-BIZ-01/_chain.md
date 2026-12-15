# GF-BIZ-01 - Eligibility and change penalty by fare family: Economy Light vs Economy Flex

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RI-DT-BIZ-01, TC-RI-DT-BIZ-03, TC-RI-DT-BIZ-05, TC-RI-DT-BIZ-06, TC-RI-PRICING-BIZ-02, TC-RI-PRICING-BIZ-03; #66441 bug patterns: #78793, #69240
- **Verdict: FAIL**
- LIGHT (ECONOMY LIGHT): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 25 offers; same-family penalty 0 || FLEX (ECONOMY FLEX): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 10 offers; same-family penalty 0
- PNRs: QOFMKN (voided/cancelled), QOHRIB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Business Rule | LIGHT fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | Light fare: change penalty or not-changeable (TC-RI-DT-BIZ-05 / TC-RI-PRICING-BIZ-02) | FAIL | isChangeable true; same-family penalties 0 (Light fares normally carry a change fee) |
| 3 | Eligibility | Business Rule | FLEX fare eligibility answered (TC-RI-DT-BIZ-06) | PASS | HTTP 200 {"isChangeable":true} |
| 4 | Reshop | Business Rule | Flex fare: change penalty 0 on same-family offers (TC-RI-DT-BIZ-03) | PASS | penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1432 | 01326d25-8d81-436c-bcc2-80d916bcc249 | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5167 | 2e342f5a-2a0f-4f36-8976-72f85d71adac | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 6f79f263-84d7-4c87-a0d2-e30c73a602ae | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 38237 | 42e867a7-a503-4adf-8d99-4a417ba2f2bb | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10022 | c24a5a5e-16c5-4cc5-b650-aaa82d7b7051 | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4014 | d67c0b3d-d601-4e08-aa92-e75c9dd03160 | 06_LIGHT_Eligibility_req_res.json |
| 7 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 10645 | 60593449-1f10-4704-8d9e-4a3adf7a7b99 | 07_LIGHT_Reshop_req_res.json |
| 8 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 2031 | 68cfda73-5a1e-4d71-af79-42a724b46185 | 08_FLEX_Search_req_res.json |
| 9 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5029 | 3fc115e4-8b12-457c-822d-7427044757ed | 09_FLEX_FareConfirm_req_res.json |
| 10 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 34379572-86b7-4789-98b2-5a1c97b255f4 | 10_FLEX_AddPassengerDetails_req_res.json |
| 11 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 38553 | 46101896-467f-4fbb-b5c1-90be21469989 | 11_FLEX_Book_req_res.json |
| 12 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9025 | c861e511-354f-45d8-be70-b81673de5bc3 | 12_FLEX_Retrieve_req_res.json |
| 13 | FLEX_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3736 | 78927c1c-ed8a-43e3-9e3b-9b63aeaa500e | 13_FLEX_Eligibility_req_res.json |
| 14 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 10051 | 058fe963-7630-472d-82d2-d9899a860156 | 14_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 870 AED ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- LIGHT_PNR QOFMKN / gdsPNR "" (Book, UAE); tickets GF-722137052060(Booked)
- FLEX_offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- FLEX_PNR QOHRIB / gdsPNR "" (Book, UAE); tickets GF-722137052061(Booked)
- cleanup QOFMKN: Void 200 cid 1bb5586a-b692-4bd4-b840-57e531623ffd ["722137052060:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup QOHRIB: Void 200 cid 76cacc45-c6b2-411c-bf25-280f08c7109a ["722137052061:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
