# 79629_TC-EXCHANGE-SEC-08 - TC-EXCHANGE-SEC-08 - Altered or swapped responseId and selectedOfferId are rejected and nothing is exchanged

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- swapped 409, altered_responseId 200, altered_offerId 409
- PNRs: RXYURS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | swapped rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Exchange | Security | altered_responseId rejected | FAIL | HTTP 200 |
| 3 | Exchange | Security | altered_offerId rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 4 | Retrieve | Security | nothing exchanged (tickets unchanged) | FAIL | before GF-722137053870(Booked) / after GF-722137053873(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6287 | 23749850-8292-440c-81e4-18157d8292d8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6191 | 1aa8e588-18f0-46e0-bbc4-0c4452887103 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1180 | 382d06cb-c5dd-4b4a-a5ad-f022b6aa7f79 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48369 | 9816df80-43ab-4514-89a8-e5b5ef90d1ca | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12366 | 707b32ff-87f5-4c4f-96bf-c1d2c86185f1 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10385 | b634689a-a1a8-45b4-93a3-1ca927a251ea | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11592 | efc002d8-ef6d-4ce9-b96f-0291da2ff988 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8515 | b12a6742-e9a3-4aab-804f-b5aa456c6ce1 | 08_Reprice_req_res.json |
| 9 | Exchange_swapped | POST api/v2/Reissue/Exchange | 409 | 221 | 86ef763e-9cba-4aad-a5c9-4327a1517d62 | 09_Exchange_swapped_req_res.json |
| 10 | Exchange_altered_responseId | POST api/v2/Reissue/Exchange | 200 | 33299 | 132ffeae-762e-46f1-80e6-90e84e701190 | 10_Exchange_altered_responseId_req_res.json |
| 11 | Exchange_altered_offerId | POST api/v2/Reissue/Exchange | 409 | 189 | cad243f8-61b8-4b75-825a-48e176823410 | 11_Exchange_altered_offerId_req_res.json |
| 12 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 13020 | 2ead11d1-05a2-437a-a84c-7049c1f998c3 | 12_Retrieve_After_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXYURS / gdsPNR "" (Book, KSA); tickets GF-722137053870(Booked)
- cleanup RXYURS: first Void 409 (cid 71df6eb1-b2fb-4c87-9d93-78fd38596138), retry after 20 s 409 (cid 897b99bd-fed5-4b85-af18-fdd2a9b6ae72)
- cleanup RXYURS: Void 409 cid 897b99bd-fed5-4b85-af18-fdd2a9b6ae72 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
