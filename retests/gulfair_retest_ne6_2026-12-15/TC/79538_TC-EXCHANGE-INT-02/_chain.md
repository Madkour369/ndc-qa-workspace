# 79538_TC-EXCHANGE-INT-02 - TC-EXCHANGE-INT-02 - A reissued ticket can be voided

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-EXCHANGE-INT-02; #66441 bug patterns: GF-BUG-07
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- PNRs: RXRGEE (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Integration | Void of the reissued ticket: HTTP 200 and tickets Voided | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; after: GF-722137053585(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6025 | 308dcd9f-7cd9-4594-865f-8d78738a1cb6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6268 | a9880ddd-e166-4ed8-8731-6ce15a737ebc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 505 | 9a659805-c58b-4f0c-9a2c-0429b9a005d9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47122 | 329b4004-541a-460b-8269-3bff1d1b54d4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11387 | 43cf54c7-2e4a-41d4-8e46-9b2d56a7d4bc | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 8865 | 05bd006f-2b1a-4449-b33d-fab8b0650fe6 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10620 | 8dbcd01a-da6a-47eb-8acb-a54888dfd497 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8241 | 6d3b4c05-86ce-4890-b1a3-ed953290684f | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34060 | f2fd6737-9f21-4ca1-8aa7-5c66217e1fd4 | 09_Exchange_req_res.json |
| 10 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 12032 | 8a1bfe2c-897e-45b8-a16d-6a4e1da9c652 | 10_Retrieve_BeforeVoid_req_res.json |
| 11 | Void | POST api/v2/FlightBooking/Void | 409 | 482 | bef70377-1a78-4fa9-b0d5-10cda17f076e | 11_Void_req_res.json |
| 12 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 11931 | ae408b1c-77d5-4946-9223-e830cebe2199 | 12_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXRGEE / gdsPNR "" (Book, UAE); tickets GF-722137053475(Booked)
- cleanup RXRGEE: Void 409 cid bef70377-1a78-4fa9-b0d5-10cda17f076e ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup RXRGEE: first Void 409 (cid cd3da875-1b70-4187-94f8-94d1a81f4d5d), retry after 20 s 409 (cid d9d9d93e-105d-4ad0-a0b2-49e331c8e9e4)
- cleanup RXRGEE: Void 409 cid d9d9d93e-105d-4ad0-a0b2-49e331c8e9e4 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
