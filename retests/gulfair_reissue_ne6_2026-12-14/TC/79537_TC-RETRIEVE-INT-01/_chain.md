# 79537_TC-RETRIEVE-INT-01 - TC-RETRIEVE-INT-01 - Retrieve with the Exchange pnr returns the reissued booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-RETRIEVE-INT-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPWQFM (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Integration | HTTP 200 and the Exchange tickets | PASS | HTTP 200; GF-722137052434(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1417 | 4b497c80-ec81-4b2b-a8ab-bbadb9f50f92 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5042 | 6e7f1e36-78ad-4dd1-ac7a-fc5055700b80 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 5b4ae2ee-a09e-4cbe-8977-5c9d7d68fb90 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42085 | dca221c1-687a-47ec-adc6-6029a6b30f36 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10254 | f620f15c-8031-4330-b793-9b05484f9e7a | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9639 | 9e43c4b1-bb65-4297-b717-4cdefa02134a | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10877 | 256cffba-1e95-4de3-8d84-1bc5c093fcba | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8141 | e3d6acda-74bc-4613-87f6-24aa9fe33a32 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32230 | 61c02269-34ce-44cd-9818-7e4eda5a74bb | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8505 | c082e5d7-2b84-417d-9c94-85135068d9d5 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | Retrieve_ExchangePnr | POST api/v2/FlightBooking/Retrieve | 200 | 8555 | 27f0e099-283d-43c9-9934-e12705a294fb | 11_Retrieve_ExchangePnr_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPWQFM / gdsPNR "" (Book, UAE); tickets GF-722137052431(Booked)
- cleanup OPWQFM: first Void 409 (cid 675b21d6-ac04-45d9-9f54-37cfdea7704e), retry after 20 s 409 (cid b3ccc896-32b3-48e9-8528-1743da8caeca)
- cleanup OPWQFM: Void 409 cid b3ccc896-32b3-48e9-8528-1743da8caeca ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
