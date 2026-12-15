# 79536_TC-EXCHANGE-INT-01 - TC-EXCHANGE-INT-01 - The new ids from Reprice are accepted by Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-EXCHANGE-INT-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYDOJY (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Integration | Reprice responseId + selectedOffer.offerId accepted: HTTP 200 | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1318 | 9950378f-78b8-4388-9644-bb5cf3c65c67 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5020 | f546bb37-7392-40ab-b9ac-c07dc0d0eb2e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | ce76d0b0-c04f-4fd1-9b7e-83b103d58617 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40398 | 78f55201-e38a-47a2-a18f-e98b07c4d1d5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11473 | 7608501f-73a7-4f6b-b056-49db9d4a29be | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9580 | 22df7808-645b-4db3-a574-552b39264d59 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11939 | 9e794e33-39d1-4c49-af4c-fe1fae5ab866 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8074 | 976b652c-8a8e-4139-bb2b-9191b105a463 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34320 | 94faec1c-eb66-4319-9b72-b761ed87ab44 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDOJY / gdsPNR "" (Book, UAE); tickets GF-722137052300(Booked)
- cleanup OYDOJY: first Void 409 (cid 68f21bc2-7fea-4dd5-98e1-8fb3e40a66f9), retry after 20 s 409 (cid 2300600b-6e05-40c7-839f-25c8d64e4c62)
- cleanup OYDOJY: Void 409 cid 2300600b-6e05-40c7-839f-25c8d64e4c62 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
