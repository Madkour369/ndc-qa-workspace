# 79506_TC-REISSUE-BIZ-03 - TC-REISSUE-BIZ-03 - The supplier change fee or penalty is returned in the reissue pricing

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-03; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- HTTP 200
- PNRs: SEECOF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | penalty returned and equal to the fare-rule fee 257 | FAIL | booked ECONOMY SMART; reshop penalty 0; reprice penalty 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1517 | ce8a8ac5-6167-484a-b656-0a32b8cea3c1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4982 | 16d3db6c-92c7-4870-bfe9-72916b55311a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 301 | 175d9227-ac70-49e5-9a97-bd85f484bfa5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41020 | 97783049-f943-416e-8e4c-70f7ca77996d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9199 | 81581408-5ad3-4f17-8448-51250f27eebe | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10721 | 64101545-cfd2-46f4-844a-4ce99576b36b | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8129 | 64a91dd4-ffe5-4dd1-8ed2-192ab5194413 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SEECOF / gdsPNR "" (Book, UAE); tickets GF-722137052290(Booked)
- cleanup SEECOF: Void 200 cid 330208be-5ea2-446c-b054-0a0d04dd25b2 ["722137052290:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
