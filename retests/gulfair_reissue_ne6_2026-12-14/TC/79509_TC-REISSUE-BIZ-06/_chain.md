# 79509_TC-REISSUE-BIZ-06 - TC-REISSUE-BIZ-06 - An Economy to Business upgrade is reflected in Retrieve

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SKKQLX (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052425(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052299 / exchange 722137052425 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052425 / exchange 722137052425 |
| 5 | Retrieve | Business Rule | Retrieve cabin is Business | PASS | cabin BUSINESS; family FALCON GOLD SMART |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1789 | 3815ca07-7be4-4143-913e-771ed4b4ba59 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5313 | a992fc24-c362-4647-8132-730a45d7e486 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | a0bdff00-cc19-493c-b3ae-1de0f278a394 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42509 | 705dbf9a-7884-4a13-9967-16b3cbb12688 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9570 | ef7be678-0ff2-4b75-b086-2c2bb0d3b484 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9658 | fd5a9336-1a2b-452b-ac85-4ea85b4a558b | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11108 | 9990141d-5133-4c4d-95a0-159446390968 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8184 | 07d6b48d-04ed-45d4-ab85-5e4a7b85288c | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 35876 | 110dd3e0-1174-4dc1-8852-125d7de35c4d | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9598 | 51659a26-96f0-4f64-943c-6b0b4b2d3833 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SKKQLX / gdsPNR "" (Book, UAE); tickets GF-722137052299(Booked)
- cleanup SKKQLX: first Void 409 (cid 7ec20988-c2aa-4eb4-86ea-258d6b803128), retry after 20 s 409 (cid ba4d6f15-a227-481e-8573-e42c65a2c5b7)
- cleanup SKKQLX: Void 409 cid ba4d6f15-a227-481e-8573-e42c65a2c5b7 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
