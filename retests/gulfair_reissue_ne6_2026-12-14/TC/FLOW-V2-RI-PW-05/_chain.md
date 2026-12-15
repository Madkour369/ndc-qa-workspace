# FLOW-V2-RI-PW-05 - FLOW-V2-RI-PW-05 - Pairwise 05: origin/destination change, 1 ADT, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYHXEN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052708(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052701 / exchange 722137052708 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want AUH-BAH 2027-01-15 / BAH-AUH 2027-01-22; have AUH-BAH 2027-01-15 / BAH-AUH 2027-01-22 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052708 / exchange 722137052708 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3996 | fb1dd2c6-d77e-4623-86a3-e8b3a0139a71 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5668 | d9fbc690-f7ec-425b-b148-29b3269686b3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | 559775e1-2bc2-4654-a2b7-98b04b09a175 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39628 | 01312f49-e9e9-4e85-8784-6e81f98f7f54 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10122 | 4c0dd50c-7c86-4208-a722-2d870e0c8e6e | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9706 | 57d83d6d-2746-42cb-86f8-c9469d67609f | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4526 | ccbffaec-5c99-4432-a396-0fe4d1d6bb18 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 14633 | 857077d2-6bb4-4c18-9e7f-1d7fbf67ee38 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9292 | a4d64299-24e4-4af0-818e-2ac66adad61e | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32751 | 32efc5b0-81a5-4cd2-b664-59911bad8f0f | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8921 | b922e9b1-440f-440e-8b87-a6301a842222 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OYHXEN / gdsPNR "" (Book, UAE); tickets GF-722137052701(Booked)
- cleanup OYHXEN: first Void 409 (cid 11ed5697-d676-4095-bbb6-6010e5858954), retry after 20 s 409 (cid f2c8d9af-a77c-427f-908f-56c2f617749b)
- cleanup OYHXEN: Void 409 cid f2c8d9af-a77c-427f-908f-56c2f617749b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
