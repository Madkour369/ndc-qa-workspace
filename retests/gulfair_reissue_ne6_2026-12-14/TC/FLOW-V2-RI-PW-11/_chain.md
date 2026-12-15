# FLOW-V2-RI-PW-11 - FLOW-V2-RI-PW-11 - Pairwise 11: class upgrade (Eco->Bus), 1 ADT + 1 INF, one-way, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYFZWC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052719(Booked), null-722137052626(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052622,722137052623 / exchange 722137052719,722137052626 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052719,722137052626 / exchange 722137052719,722137052626 |
| 5 | Retrieve | Positive | cabin after exchange BUSINESS | PASS | BUSINESS |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1349 | e4edc9fe-0fc2-4123-af5b-57444cd8af01 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5376 | 884888f1-dc55-4bcc-81a2-09b6b29efd38 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | b126d92b-776e-4c2f-8a95-a3fb34b2c28e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42317 | 39545685-86e4-4644-a059-265f247c00ec | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10218 | 68b0d56c-f2c8-49f9-8a69-439a8cef2b8a | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9806 | 84318cd8-c42c-443b-b207-7869ad586eb9 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3933 | 28ff58ca-f60f-4928-a48d-8d9ed8e300b0 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10590 | 97c2da17-3af1-4e95-904e-b07f17567204 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9218 | 7eebe515-23ab-40a4-af28-6adc945946f8 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34498 | 3b6c9804-6c91-4e60-90f4-55e2b909325e | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8405 | cd77890a-641c-4dad-9914-5f696916d8db | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFZWC / gdsPNR "" (Book, UAE); tickets GF-722137052622(Booked), GF-722137052623(Booked)
- cleanup OYFZWC: first Void 409 (cid a02b60c9-5ee1-4700-a292-f7be20ca2897), retry after 20 s 409 (cid 7de192d7-dd9d-4ac8-8d4d-09173837e0ca)
- cleanup OYFZWC: Void 409 cid 7de192d7-dd9d-4ac8-8d4d-09173837e0ca ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
