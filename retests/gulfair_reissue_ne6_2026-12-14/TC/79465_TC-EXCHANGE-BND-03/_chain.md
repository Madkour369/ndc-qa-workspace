# 79465_TC-EXCHANGE-BND-03 - TC-EXCHANGE-BND-03 - Exchange after a 30-minute wait following Reprice is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-EXCHANGE-BND-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYIDMB (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Boundary | Exchange 30 min after Reprice: issued (200) or rejected as expired (4xx), no server error | PASS | HTTP 200; GF-722137052317(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2663 | 7f224be2-cfc8-4862-b81d-17e18c91f389 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5504 | ff712207-8dbc-4f22-bb4f-af46f73dfe9b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 217 | 2bd116e0-2aae-4759-8dd2-d1762d780de2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40965 | af752789-9cf7-4c4f-a070-315668c79ef7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10276 | 8c911454-3922-47df-a556-a1f7bcacf664 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9888 | b879152a-4f54-4d5a-8230-52970647db27 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8055 | d3da2877-0dd5-48aa-aa5e-11e0916271ba | 07_Reprice_req_res.json |
| 8 | Exchange_After30min | POST api/v2/Reissue/Exchange | 200 | 22686 | b2d0a3c1-ae23-4a02-b5b3-84616cf94735 | 08_Exchange_After30min_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYIDMB / gdsPNR "" (Book, UAE); tickets GF-722137052317(Booked)
- waiting 30 minutes from 2026-12-14T11:18:13.565Z
- cleanup OYIDMB: first Void 409 (cid 58402aea-7d3e-4712-b9bb-aaba9e3616c1), retry after 20 s 409 (cid 5628c4fd-65d7-44d1-a58d-2bfd87da817b)
- cleanup OYIDMB: Void 409 cid 5628c4fd-65d7-44d1-a58d-2bfd87da817b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
