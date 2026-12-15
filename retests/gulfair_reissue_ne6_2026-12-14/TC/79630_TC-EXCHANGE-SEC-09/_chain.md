# 79630_TC-EXCHANGE-SEC-09 - TC-EXCHANGE-SEC-09 - Five simultaneous Exchange calls with the same ids issue one set of tickets only

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-09; #66441 bug patterns: -
- **Verdict: PASS**
- 200,409,409,409,409
- PNRs: OXGGJU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | at most one success and one ticket set | PASS | statuses 200,409,409,409,409; distinct ticket sets 1; retrieve GF-722137052500(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1391 | 1d5f1d9d-8b27-4e2f-a65b-a936c9ca9f85 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5043 | cc19cd71-43a8-4181-bc5d-58c1bc520384 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 93608963-cb86-405a-b06b-d1f7754cc7ea | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38638 | 430a2526-117b-49af-b4fd-5fdc3e71673b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10813 | 606c6df6-f9b5-4095-a853-712eb5b47972 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 11067 | fa4fc03d-1a22-4c07-8717-78f7f85e6cee | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11837 | 4619b6cb-8cc2-4e39-878e-08410283e027 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8610 | 6fa76eda-6ac0-41d5-a241-dda9aa3014b3 | 08_Reprice_req_res.json |
| 9 | Exchange_parallel_1 | POST api/v2/Reissue/Exchange | 200 | 33403 | e632d46e-436b-4d47-9eff-874962a1d672 | 09_Exchange_parallel_1_req_res.json |
| 10 | Exchange_parallel_2 | POST api/v2/Reissue/Exchange | 409 | 552 | 0b155792-e72d-4914-92ec-7feda571fd4f | 10_Exchange_parallel_2_req_res.json |
| 11 | Exchange_parallel_3 | POST api/v2/Reissue/Exchange | 409 | 619 | cfbe8570-d978-452f-8e3c-7b9c73ef58f0 | 11_Exchange_parallel_3_req_res.json |
| 12 | Exchange_parallel_4 | POST api/v2/Reissue/Exchange | 409 | 482 | 2c9e98a6-8c6c-460b-9cc7-4c904a06cdb6 | 12_Exchange_parallel_4_req_res.json |
| 13 | Exchange_parallel_5 | POST api/v2/Reissue/Exchange | 409 | 472 | f4a05b92-0c20-47f2-a702-319c27888b49 | 13_Exchange_parallel_5_req_res.json |
| 14 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9248 | 833cbb2e-5727-49b0-b533-a6094e84f41c | 14_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXGGJU / gdsPNR "" (Book, UAE); tickets GF-722137052497(Booked)
- cleanup OXGGJU: first Void 409 (cid 8678d3bb-4cb9-43f7-ad5a-cc3e1d45b3ed), retry after 20 s 409 (cid b5127900-a088-4b5c-9585-24bf3809e1ca)
- cleanup OXGGJU: Void 409 cid b5127900-a088-4b5c-9585-24bf3809e1ca ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
