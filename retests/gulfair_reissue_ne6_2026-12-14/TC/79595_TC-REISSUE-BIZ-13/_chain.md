# 79595_TC-REISSUE-BIZ-13 - TC-REISSUE-BIZ-13 - A reissue back to the original flight charges only the change penalty

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-13; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYSNYC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137053003(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052935 / exchange 722137053003 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-18; have DXB-BAH 2027-01-18 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137053003 / exchange 722137053003 |
| 5 | Reprice | Business Rule | back to the original flight: amount due = change penalty only (257) (GF-BUG-01) | FAIL | HTTP 200; totalAmount 100; modifyPrice {"penalty":{"amount":0,"currency":"AED"},"baseDifference":{"amount":100,"currency":"AED"},"taxDifference":{"amount":0,"currency":"AED"}} |
| 6 | Exchange | Business Rule | Exchange back to the original flight HTTP 200 | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1492 | e0573a6d-8ccd-4f62-ad46-749d6fb9874c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5268 | f12450cb-56cc-4455-a731-447cba3d4b36 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 096174b2-8604-4d38-a536-f3309d8dc0aa | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 53677 | 17bca152-782b-4ccf-b14b-2f7c6e1c46e2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 14071 | 21432b9d-7ef3-49fa-8f1f-abe1c16cd4c7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 18863 | 56ca4cf9-0c5a-497b-8ed8-89ac0d709547 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 16484 | ad46956a-ee02-4cd2-8a47-a4773380560c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 10996 | c40c28e4-fb3c-4d6e-9934-3e5b028b0cab | 08_Reprice_req_res.json |
| 9 | Exchange_ToB | POST api/v2/Reissue/Exchange | 200 | 50562 | bb4e783b-c77a-453c-9939-f9ba7bfb13c9 | 09_Exchange_ToB_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 12377 | 9adaa050-6ea1-410b-828e-5a1d2a70ead3 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Reshop_BackToA | POST api/v2/Reissue/Reshop | 200 | 13889 | b2a267b2-5cf9-4602-96c4-1523c68496ef | 11_Reshop_BackToA_req_res.json |
| 12 | Reprice_BackToA | POST api/v2/Reissue/Reprice | 200 | 10397 | c724051b-a7ab-47cc-a55f-8a1920a05ce5 | 12_Reprice_BackToA_req_res.json |
| 13 | Exchange_BackToA | POST api/v2/Reissue/Exchange | 200 | 45070 | 12ceb527-6841-4054-b162-5219537bdb85 | 13_Exchange_BackToA_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYSNYC / gdsPNR "" (Book, UAE); tickets GF-722137052935(Booked)
- booked ECONOMY SMART on D+30; fare-rule date-change fee 257
- cleanup OYSNYC: first Void 409 (cid 3e05f99e-72cd-4d40-ab9b-7b35269b46d6), retry after 20 s 409 (cid bc72ea79-8627-472e-af18-c039f5841644)
- cleanup OYSNYC: Void 409 cid bc72ea79-8627-472e-af18-c039f5841644 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
