# AM-RI-04 - One-way booking reissued to a round trip (add JED-CAI)

- Run: 2026-12-15T14:34:36.221Z -> 2026-12-15T14:35:33.984Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue trip type; type: Positive
- **Verdict: FAIL**
- Reshop HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking has 1 journey(s); send exactly one SearchCriteria for each. Changing only some journeys is not supported.
- PNRs: 9FNWUZ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 5ba21da9-a0b3-40c8-b4cb-d9b92bd902be |
| 2 | Reshop returns offers | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has 1 journey(s); send exactly one SearchCriteria for each. Changing only some journeys is not supported.; 0 offers | f2370bf5-75cd-445d-a064-34e095d31f33 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2084 | 4eac9075-1ad2-46f7-8f26-5d0751458603 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 744 | 1ab040e6-a246-448f-9c59-302d165f1fca | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 131 | e293760f-2cac-4ce6-ab60-37a6cdfcbb76 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22648 | 7a9822e0-6536-4392-ac4e-d8a5ed331173 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5262 | fd90d025-3544-40f6-9da0-c3d8b2674312 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 5945 | aaea03e7-ece4-4272-8d53-2d01ada17ce3 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2854 | 5ba21da9-a0b3-40c8-b4cb-d9b92bd902be | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 409 | 2378 | f2370bf5-75cd-445d-a064-34e095d31f33 | 08_Reshop_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FNWUZ gdsPNR 9FOGHE; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222832(Booked)"}
- cleanup 9FNWUZ: Void 200 cid d92727d2-c51f-4845-abd2-6176383743fc ; after: Retrieve 409 => VOIDED/CANCELLED
