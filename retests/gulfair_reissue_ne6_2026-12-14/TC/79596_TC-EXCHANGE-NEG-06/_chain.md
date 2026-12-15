# 79596_TC-EXCHANGE-NEG-06 - TC-EXCHANGE-NEG-06 - A retry after a client-side timeout issues one set of tickets only

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-06; #66441 bug patterns: -
- **Verdict: PASS**
- This operation was aborted then 409
- PNRs: SIKHQJ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | one ticket set after timeout + retry (ticket count unchanged) | PASS | first call This operation was aborted; retry HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; tickets before GF-722137052581(Booked) / after GF-722137052585(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1358 | 48335d4f-c4cd-497c-a97c-6a7727615651 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5107 | 7db0f9e9-087f-47c2-9759-ff2951b54f7d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | b082bfc8-2a0f-4c2c-877c-082ef73e0555 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44082 | d67d021d-86f5-43f1-853d-da064df05f9f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10797 | aaadfaaf-c16a-4e17-b46e-027920f2bee5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9701 | bb526924-6263-4397-a6fe-ad3e72b6aa05 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9706 | 334843f6-d3ac-495c-b0f9-904b7583ba1f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7710 | 43e76649-a463-4b88-9786-1c175e7b1832 | 08_Reprice_req_res.json |
| 9 | Exchange_ClientTimeout_3s | POST api/v2/Reissue/Exchange | 0 | 3017 | d49206de-bf77-4ce1-a0d9-6380df49b9b0 | 09_Exchange_ClientTimeout_3s_req_res.json |
| 10 | Exchange_Retry | POST api/v2/Reissue/Exchange | 409 | 525 | 71441720-1ba0-4316-bd50-3a5a53875f28 | 10_Exchange_Retry_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 11540 | 4f1d6523-2214-423b-a46e-fde5aa8b493c | 11_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SIKHQJ / gdsPNR "" (Book, UAE); tickets GF-722137052581(Booked)
- cleanup SIKHQJ: Void 409 cid 1b5aea48-1aab-42e4-a642-84ef71096243 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
