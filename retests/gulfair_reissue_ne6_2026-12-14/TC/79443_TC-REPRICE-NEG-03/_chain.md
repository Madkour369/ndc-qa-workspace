# 79443_TC-REPRICE-NEG-03 - TC-REPRICE-NEG-03 - A V2 FlightSearch offerId (not from Reshop) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.
- PNRs: OONMVM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | Search responseId/offerId rejected by Reprice | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1390 | 3b84ee0a-f2a7-4299-b2ba-2b7c89d0f17d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5803 | 09a19dd3-c0e4-4c7b-bc80-0f7dd8961f86 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | c1bcd8c4-52cb-40fc-b15d-1be7524d717a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39903 | 0a34ea3b-dda9-468d-96f1-2c791dcc82a8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9994 | aa0da02d-c460-4d93-96cd-e09c77b0036e | 05_Retrieve_req_res.json |
| 6 | Search_NewBooking | POST api/v2/FlightSearch/Search | 200 | 1474 | a1ee1081-3865-46e1-9a16-8c14762e2581 | 06_Search_NewBooking_req_res.json |
| 7 | Reprice_SearchIds | POST api/v2/Reissue/Reprice | 409 | 135 | 00e4a95f-5030-4a12-a2ba-8baa83f582e4 | 07_Reprice_SearchIds_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OONMVM / gdsPNR "" (Book, UAE); tickets GF-722137052245(Booked)
- cleanup OONMVM: Void 200 cid bf02beb5-a1a8-4ed1-8983-25f0e38cf0ef ["722137052245:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
