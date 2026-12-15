# 79587_TC-RETRIEVE-BIZ-06 - TC-RETRIEVE-BIZ-06 - The infant stays linked to the same adult after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYNLEO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | infant parent link unchanged | FAIL | before JO->AHMED / after JO->null |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1575 | 3b6e5e33-e22a-4035-b085-28bd95e1fde9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5110 | c4b64dd6-9c7c-454a-a38c-fcc58b3c92d5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | c651fa6c-82dd-4432-a6cc-39faa2a7ffa2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42596 | ccd0ea6b-3f06-4c57-85af-7c047ac242b4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13478 | d735ec0d-7815-40ce-be13-3c93165a9ff9 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 13893 | 01680df0-4eb2-4acd-ae44-b56beeb701f9 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11984 | 51d7a377-efd6-4f80-902b-2951924ebdaa | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9205 | 74de2af3-b352-46e9-8079-9d4245b43ed4 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 38074 | b1313685-d922-49d0-aaaf-e640ae519a42 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9116 | 7ccef1fc-345e-41c9-8c6a-8334d361df35 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNLEO / gdsPNR "" (Book, UAE); tickets GF-722137052578(Booked), GF-722137052579(Booked)
- cleanup OYNLEO: first Void 409 (cid 95f9cb6d-fade-4347-8583-25472f4c6159), retry after 20 s 409 (cid b0fe64b7-60a2-4cba-a6a7-04dfeba7ac82)
- cleanup OYNLEO: Void 409 cid b0fe64b7-60a2-4cba-a6a7-04dfeba7ac82 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
