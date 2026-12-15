# 79586_TC-RETRIEVE-BIZ-05 - TC-RETRIEVE-BIZ-05 - Passenger names, dates of birth, documents and contacts are unchanged after Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SHRHVO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | passengers and contacts identical | PASS | before [["AHMED","AUTOMATION","1996-05-20T00:00:00","A13331401","ADT"]]{"CNCT-1":{"email":"AUTOMATION@EXAMPLE.COM","phone":{"type":"","countryDialingCode":"20","phoneNumber":"1001234567"},"address":{"line1": / after [["AHMED","AUTOMATION","1996-05-20T00:00:00","A13331401","ADT"]]{"CNCT-1":{"email":"AUTOMATION@EXAMPLE.COM","phone":{"type":"","countryDialingCode":"20","phoneNumber":"1001234567"},"address":{"line1": |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1659 | a7fbc083-4e1e-451f-b6b4-9a596a25e7d5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5157 | ca609f66-1d8d-4f4e-a7a2-0efaffba4352 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 167 | 8c485f72-e515-42d0-88ea-e1880f22b6b1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41173 | a7b33836-1277-425b-9371-4b4515baaa47 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9052 | 0ca5ff53-5c65-403f-bc83-407b836eec79 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10306 | 28040116-cdea-4976-beac-1ff49278df96 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10447 | 4aaa7acd-3076-43b3-8305-97a026b9a768 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8455 | 0f5dee5a-09de-4d7c-9da0-43c49f79dd45 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30508 | ce04db33-a2a5-4dc7-bfdb-80c1807bfa73 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9395 | 57b62520-f769-40da-8c36-6411ace41cb6 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHRHVO / gdsPNR "" (Book, UAE); tickets GF-722137052573(Booked)
- cleanup SHRHVO: first Void 409 (cid 2c14b39f-b646-4c87-9e00-0fe1ec914e68), retry after 20 s 409 (cid 620cca9c-df1b-4565-bf6d-840fbef2f5d1)
- cleanup SHRHVO: Void 409 cid 620cca9c-df1b-4565-bf6d-840fbef2f5d1 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
