# EgyptAir / NOKEY - Retrieve without / with an invalid x-api-key (source 69136 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: PASS**
- PNRs: YEOT7I

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RETRIEVE-NO-KEY | 69136 | PASS | no key -> HTTP 401 {"Status":401,"TransactionId":"c20fe3cc-1482-4b81-b756-c57259b40ed7","ErrorCode":"AuthenticationError","ErrorMessage":"Authentication error. Please ch | c20fe3cc-1482-4b81-b756-c57259b40ed7 |
| RETRIEVE-INVALID-KEY | 69136 | PASS | invalid key -> HTTP 401 {"Status":401,"TransactionId":"31b64ea8-b25c-4298-8622-6b50d0c4f156","ErrorCode":"AuthenticationError","ErrorMessage":"Authentication error. Please ch | 31b64ea8-b25c-4298-8622-6b50d0c4f156 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3361aa14-b8dc-4b0b-bdad-cb184cd26fdb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 40777ab9-47c5-49da-a7fe-99857a55b375 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | dec6e83f-6972-465d-8c4d-cf773e30115a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | e512c496-0870-46aa-87f2-d90f876c32b5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | a53adedf-e5d2-495c-961e-cf795b4f8367 | 05_Retrieve_req_res.json |
| 6 | Retrieve_NoApiKey | POST api/v2/FlightBooking/Retrieve | 401 | c20fe3cc-1482-4b81-b756-c57259b40ed7 | 06_Retrieve_NoApiKey_req_res.json |
| 7 | Retrieve_InvalidApiKey | POST api/v2/FlightBooking/Retrieve | 401 | 31b64ea8-b25c-4298-8622-6b50d0c4f156 | 07_Retrieve_InvalidApiKey_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEOT7I / gdsPNR -
- cleanup YEOT7I: void 200 cid 34d49a2f-ae79-473a-ac53-b80ed043c4d2; after: no tickets (retrieve 409) => VOIDED
