# 79598_TC-EXCHANGE-NEG-08 - TC-EXCHANGE-NEG-08 - Void and Exchange sent at the same time leave the booking in one consistent state

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-08; #66441 bug patterns: -
- **Verdict: PASS**
- void 200 / exchange 409
- PNRs: OYCNZA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | only one of Void / Exchange succeeded and Retrieve shows one consistent state | PASS | Void HTTP 200; Exchange HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 101: Order Expired; Retrieve HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 tickets  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1600 | 5d41ad81-ee33-44c8-9087-efbd56dcf221 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5215 | fcd8e59f-8e50-442c-bb10-a4f7f5f37976 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 289 | 2948d009-19d6-405d-8c13-4ff1f563626d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41985 | d79c9e00-dcd0-4ed1-a8c6-5295d05015fd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9282 | 8299e0c2-daeb-4c80-9a74-266ad0bf9c0f | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9979 | a077d1e2-d2c0-462c-a0b4-9ae69a28f28b | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11112 | eb7fa1f9-cfd4-49fb-a2df-603734d0f212 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9053 | 86fdf758-9f99-4c8a-bf31-3c16918ff994 | 08_Reprice_req_res.json |
| 9 | Void_parallel | POST api/v2/FlightBooking/Void | 200 | 7076 | d244c788-17be-4ed9-b214-43b50d98c33b | 09_Void_parallel_req_res.json |
| 10 | Exchange_parallel | POST api/v2/Reissue/Exchange | 409 | 10077 | dc2054cc-17b0-4c83-87d6-9586e7b94351 | 10_Exchange_parallel_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 409 | 4762 | c9010661-8e06-4dfc-a546-f3be142f1553 | 11_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYCNZA / gdsPNR "" (Book, UAE); tickets GF-722137052591(Booked)
