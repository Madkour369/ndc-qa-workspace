# 79589_TC-RETRIEVE-BIZ-07 - TC-RETRIEVE-BIZ-07 - baggageDetails and the fare family after Exchange are those of the new offer

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PANZKT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | fare family = repriced family | PASS | booked ECONOMY SMART; repriced ECONOMY FLEX; retrieve ECONOMY FLEX |
| 2 | Retrieve | Business Rule | baggageDetails = repriced offer baggage | FAIL | retrieve [] / reprice [] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7244 | 945df5a4-91e8-49e2-814d-c826cdc54763 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5534 | 25707226-8e83-43c5-97fb-9c2e015144cc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 895 | f6168509-3b28-4e5c-b72a-83fe155336d8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49943 | 04682486-fed1-414b-94d5-8a7565425757 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11448 | b6f788da-5934-431e-9476-7a68a81aa1a1 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10990 | ddb4522f-ecae-4ba6-8667-a58d9dfd0d28 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13142 | 9082689b-22ca-4b5a-82e5-283efc89218c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8252 | d6c783d3-64b7-42ec-ac97-4b8e8539b7be | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36236 | c5b0bb08-4d78-448a-ac26-3a405a811f98 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10365 | 53324db5-45b3-4ec9-baaf-d5723c9dcaeb | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PANZKT / gdsPNR "" (Book, KSA); tickets GF-722137054024(Booked)
- cleanup PANZKT: first Void 409 (cid 8ca5b171-a140-4426-a69c-b0063d56faa8), retry after 20 s 409 (cid b8b7a25e-1a51-421f-babc-7119d1241e6a)
- cleanup PANZKT: Void 409 cid b8b7a25e-1a51-421f-babc-7119d1241e6a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
