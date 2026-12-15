# 79514_TC-RETRIEVE-BIZ-02 - TC-RETRIEVE-BIZ-02 - bookingStatus and the state of the original tickets after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SAJBES (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | bookingStatus present; original tickets no longer active (absent or Exchanged) | PASS | bookingStatus Booked; originals 722137052293 -> not listed |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1516 | b3532fc7-b3d5-4ff1-8aea-1b9575ec8b6d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5043 | db0e6505-a44d-4b45-9357-b63ddaff57cd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 154 | a2a2c051-8a19-45b2-9a31-c21f6c755057 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40335 | d6097166-911c-4f81-a212-b8567d9b90fb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9185 | 89697041-7e14-4dcc-b030-fcf51934434f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9312 | 349776ae-00c9-4738-becc-70d5ca4bbc05 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10843 | 83d7d008-653a-4ed9-b238-d4124ba5c436 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7958 | 337cdbde-5447-418d-9c5f-eefb1fa34d62 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31036 | 676857a3-3ed0-4dc9-96ee-81e63358a67e | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10719 | ed1498c0-f65d-4e6c-98eb-bcbba897ed60 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAJBES / gdsPNR "" (Book, UAE); tickets GF-722137052293(Booked)
- cleanup SAJBES: first Void 409 (cid 53c2057d-91fe-46ee-a3be-b5eaed8015f6), retry after 20 s 409 (cid 0ac34294-4951-4261-967a-6126852a9307)
- cleanup SAJBES: Void 409 cid 0ac34294-4951-4261-967a-6126852a9307 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
